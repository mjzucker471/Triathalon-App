import { useEffect, useState } from 'react'
import { CalendarDays, Check, ChevronRight, Flame, Play, Sparkles, Trophy, Users, Watch } from 'lucide-react'
import { events, funnelSteps, groups, wearables } from './data'
import { fmtDist, useStore } from './store'
import { todayIndex, weekLoad } from './plan'
import { AvatarStack, LiveDot, SportChip, sportMeta } from './ui'
import type { Seg } from './Community'
import Schedule from './Schedule'

export type Tab = 'training' | 'community' | 'shop' | 'me'
type View = 'today' | 'plan' | 'progress'

export default function Training({ go, openCoach }: { go: (t: Tab, groupId?: string, seg?: Seg) => void; openCoach: () => void }) {
  const [view, setView] = useState<View>('today')
  const { state, dispatch } = useStore()
  const { profile, funnel } = state
  const week = state.plan[0]?.days ?? []
  const todayIdx = todayIndex()
  const today = week[todayIdx]
  const nextUp = week.slice(todayIdx + 1).find((d) => d.sport)
  const [running, setRunning] = useState(false)
  const [secs, setSecs] = useState(0)
  const event = events.find((e) => e.id === profile.eventId)
  const done = funnel.length
  const live = groups.flatMap((g) => g.sessions.filter((s) => s.startsInMin < 0 || s.startsInMin < 60).map((s) => ({ g, s }))).slice(0, 3)

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setSecs((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [running])

  const actionFor = (id: string) => {
    if (id === 'connect') return () => go('me')
    if (id === 'share' || id === 'comment') return () => go('community', undefined, 'feed')
    return () => document.getElementById('todays-workout')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</p>
          <h1>Training</h1>
        </div>
      </header>
      <div className="segmented">
        <button className={view === 'today' ? 'on' : ''} onClick={() => setView('today')}>Today</button>
        <button className={view === 'plan' ? 'on' : ''} onClick={() => setView('plan')}>Plan</button>
        <button className={view === 'progress' ? 'on' : ''} onClick={() => setView('progress')}>Progress</button>
      </div>

      {view === 'plan' && <Schedule />}
      {view === 'progress' && <Progress />}
      {view === 'today' && <>

      {done < funnelSteps.length ? (
        <section className="card funnel">
          <div className="funnel-head">
            <div>
              <h3>Your first week</h3>
              <p>{done} of {funnelSteps.length} done. Five small steps that turn a first workout into a habit.</p>
            </div>
            <div className="ring" style={{ ['--p' as string]: `${(done / funnelSteps.length) * 100}%` }}><span>{done}/{funnelSteps.length}</span></div>
          </div>
          <ol className="funnel-steps">
            {funnelSteps.map((s, i) => {
              const isDone = funnel.includes(s.id)
              const isNext = !isDone && funnelSteps.findIndex((x) => !funnel.includes(x.id)) === i
              return (
                <li key={s.id} className={`${isDone ? 'done' : ''} ${isNext ? 'next' : ''}`}>
                  <span className="bullet">{isDone ? <Check size={14} /> : i + 1}</span>
                  <span className="fs-text"><b>{s.label}</b><small>{s.hint}</small></span>
                  {isNext && <button className="btn small primary" onClick={actionFor(s.id)}>Go</button>}
                </li>
              )
            })}
          </ol>
        </section>
      ) : (
        <section className="card funnel complete">
          <Trophy size={22} /> <div><b>First week complete!</b><p>You’ve built the habit. Keep the streak going with your crew.</p></div>
        </section>
      )}

      <section className="card workout" id="todays-workout">
        <div className="row between">
          <span className="eyebrow">Today’s workout</span>
          {today?.sport && <SportChip sport={today.sport} />}
        </div>
        <h2>{today?.title}</h2>
        <p className="muted">
          {today?.sport ? (today.miles ? fmtDist(today.miles, profile.units) : `${today.minutes} min`) : nextUp ? `Next up: ${nextUp.title.toLowerCase()} on ${nextUp.day}` : 'Enjoy the day off'}
          {today?.withGroup && <> · with <b>{today.withGroup}</b></>}
        </p>
        {today?.detail && today.sport && <p className="workout-detail">{today.detail}</p>}
        {!today?.sport ? (
          <button className="btn ghost full" onClick={openCoach}><Sparkles size={16} /> Want to train anyway? Ask Coach</button>
        ) : today.done ? (
          <span className="pill ok"><Check size={14} /> Done for today</span>
        ) : running ? (
          <div className="running">
            <div className="timer">{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</div>
            <button className="btn primary full" onClick={() => { setRunning(false); setSecs(0); dispatch({ type: 'completeWorkout' }) }}>
              <Check size={18} /> Finish and save
            </button>
          </div>
        ) : (
          <div className="row gap8">
            <button className="btn primary grow" onClick={() => setRunning(true)}><Play size={16} /> Start workout</button>
            <button className="btn ghost" onClick={() => dispatch({ type: 'completeWorkout' })}>Log done</button>
          </div>
        )}
        <p className="fine left">{profile.connected.length ? 'Syncs from your connected watch automatically.' : 'Connect a watch so this logs itself.'}</p>
      </section>

      <section>
        <div className="section-head">
          <h3><LiveDot /> Happening near you</h3>
          <button className="btn link" onClick={() => go('community', undefined, 'live')}>See all <ChevronRight size={14} /></button>
        </div>
        <div className="h-scroll">
          {live.map(({ g, s }) => (
            <button key={s.id} className="live-card" onClick={() => go('community', g.id, 'live')}>
              <span className={`badge ${s.startsInMin < 0 ? 'live' : 'soon'}`}>{s.startsInMin < 0 ? 'LIVE' : `in ${s.startsInMin} min`}</span>
              <b>{s.title}</b>
              <small>{g.name}</small>
              <span className="friends-line"><AvatarStack ids={s.going} size={20} /> {s.going.length} there</span>
            </button>
          ))}
        </div>
      </section>

      {event && (
        <section className="card event-count">
          <div>
            <span className="eyebrow">Training for</span>
            <h3>{event.name}</h3>
            <p className="muted">{event.date} · {event.distances}</p>
          </div>
          <div className="weeks"><b>{event.weeksOut}</b><small>weeks</small></div>
        </section>
      )}

      <button className="card coach-cta" onClick={openCoach}>
        <span className="coach-avatar"><Sparkles size={18} /></span>
        <span><b>Plan not fitting this week?</b><small>Tell Coach you’re tired, traveling or short on time and it adjusts your schedule.</small></span>
        <ChevronRight size={18} />
      </button>

      <section className="card">
        <div className="section-head"><h3>This week</h3><button className="btn link" onClick={() => setView('plan')}><CalendarDays size={14} /> Full plan</button></div>
        <ul className="week">
          {week.map((d, i) => (
            <li key={d.id} className={`${i === todayIdx ? 'today' : ''} ${d.done ? 'done' : ''}`} onClick={() => setView('plan')}>
              <span className="wd">{d.day}</span>
              <i style={{ background: d.sport ? sportMeta[d.sport].color : 'var(--line)' }} />
              <span className="wt">{d.title}{d.done && <Check size={13} className="ok-ic" />}{d.withGroup && <small><Users size={11} /> {d.withGroup}</small>}</span>
              <span className="wm">{d.miles ? fmtDist(d.miles, profile.units) : d.minutes ? `${d.minutes}m` : ''}</span>
            </li>
          ))}
        </ul>
      </section>

      </>}
    </div>
  )
}

function Progress() {
  const { state } = useStore()
  const { profile, plan } = state
  const week = plan[0]
  const planned = week ? week.days.filter((d) => d.sport).length : 0
  const doneN = week ? week.days.filter((d) => d.done).length : 0
  const event = events.find((e) => e.id === profile.eventId)
  const load = week ? weekLoad(week) : { mi: 0, min: 0, sessions: 0 }
  const bySport = (['swim', 'bike', 'run', 'tri', 'strength'] as const).map((sp) => ({ sp, n: week ? week.days.filter((d) => d.sport === sp).length : 0 })).filter((x) => x.n)
  return (
    <>
      <section className="card">
        <div className="section-head"><h3>This week</h3><span className="muted small">{doneN} of {planned} done</span></div>
        <div className="progress big"><div style={{ width: `${planned ? (doneN / planned) * 100 : 0}%` }} /></div>
        <div className="stat-row">
          <div><b>{state.workoutsDone}</b><small>workouts logged</small></div>
          <div><b>{state.checkins.length}</b><small>group check-ins</small></div>
          <div><b><Flame size={18} color="var(--accent)" /> {Math.min(state.workoutsDone, 7)}</b><small>day streak</small></div>
        </div>
      </section>
      <section className="card">
        <h3>Training mix this week</h3>
        <div className="mix">{bySport.map(({ sp, n }) => <div key={sp} style={{ flex: n, background: sportMeta[sp].color }} title={sportMeta[sp].label} />)}</div>
        <div className="row gap8 wrap">{bySport.map(({ sp, n }) => <span key={sp} className="tag">{sportMeta[sp].label} × {n}</span>)}</div>
        <p className="muted small">{fmtDist(load.mi, profile.units)} plus {load.min} min of swim, brick and strength sessions</p>
      </section>
      {event && (
        <section className="card event-count">
          <div><span className="eyebrow">Race countdown</span><h3>{event.name}</h3><p className="muted">{event.date}</p></div>
          <div className="weeks"><b>{event.weeksOut}</b><small>weeks</small></div>
        </section>
      )}
      <section className="card">
        <h3>Synced from</h3>
        <div className="row gap8 wrap">
          {profile.connected.length ? profile.connected.map((id) => <span key={id} className="tag"><Watch size={12} /> {wearables.find((w) => w.id === id)?.name}</span>) : <span className="muted small">No devices yet. Connect one under Me.</span>}
        </div>
      </section>
    </>
  )
}
