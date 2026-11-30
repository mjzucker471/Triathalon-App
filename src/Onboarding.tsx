import { useEffect, useState } from 'react'
import { ArrowLeft, Check, ChevronRight, MapPin, Users, Watch, Sparkles, CalendarDays, HeartHandshake } from 'lucide-react'
import { events, groups, wearables, type Sport } from './data'
import { useStore, type Profile } from './store'
import { AvatarStack, firstName, SportChip, sportMeta } from './ui'
import { buildWeek } from './plan'

const neighborhoods = ['Williamsburg', 'Park Slope', 'Bed-Stuy', 'Harlem', 'Upper West Side', 'West Village', 'Astoria', 'LIC']

const focusOptions: { id: Sport; title: string; sub: string }[] = [
  { id: 'tri', title: 'Triathlon', sub: 'Swim, bike and run, plus bricks' },
  { id: 'run', title: 'Running', sub: '5K to marathon' },
  { id: 'swim', title: 'Swimming', sub: 'Pool or open water' },
  { id: 'bike', title: 'Cycling', sub: 'Road, gravel or indoor' },
]

const levels = [
  { id: 'new', title: 'Just getting started', sub: 'Haven’t raced yet, or it’s been a while' },
  { id: 'some', title: 'A few races in', sub: 'Done some 5Ks, sprints or a half' },
  { id: 'serious', title: 'Racing seriously', sub: 'Chasing PRs or a 70.3 / full' },
]

const goals = [
  { id: 'people', title: 'Find my people', sub: 'Clubs and crews to train with near me', Icon: HeartHandshake },
  { id: 'consistent', title: 'Get consistent', sub: 'A steady week of training, no race needed', Icon: CalendarDays },
  { id: 'event', title: 'Train for an event', sub: 'Pick a race and build toward it', Icon: Sparkles },
]

const TOTAL = 9

export default function Onboarding() {
  const { dispatch } = useStore()
  const [step, setStep] = useState(0)
  const [p, setP] = useState<Profile>({
    name: '', focus: [], level: '', goal: '', eventId: null, days: 4, units: 'mi',
    neighborhood: 'Williamsburg', connected: [], joinedGroups: [],
  })
  const [connecting, setConnecting] = useState<string | null>(null)
  useEffect(() => { document.querySelector('.screen')?.scrollTo(0, 0) }, [step])
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }))
  const next = () => setStep((s) => {
    // skip the event picker unless they chose "train for an event"
    if (s === 4 && p.goal !== 'event') return 6
    return s + 1
  })
  const back = () => setStep((s) => (s === 6 && p.goal !== 'event' ? 4 : s - 1))
  const finish = () => { document.querySelector('.screen')?.scrollTo(0, 0); dispatch({ type: 'finishOnboarding', profile: p }) }

  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  const connect = (id: string) => {
    if (p.connected.includes(id)) return set({ connected: p.connected.filter((x) => x !== id) })
    setConnecting(id)
    setTimeout(() => {
      setConnecting(null)
      setP((x) => ({ ...x, connected: [...x.connected, id] }))
    }, 900)
  }

  const canNext = [
    true,
    p.name.trim().length > 0,
    p.focus.length > 0,
    !!p.level,
    !!p.goal,
    true,
    true,
    true,
    true,
  ][step]

  const suggested = [...groups]
    .filter((g) => p.focus.length === 0 || p.focus.includes(g.sport) || (p.focus.includes('tri') && g.sport !== 'tri'))
    .sort((a, b) => b.friendsInside.length - a.friendsInside.length || a.size - b.size)
    .slice(0, 4)

  if (step === 0) {
    return (
      <div className="onb onb-welcome">
        <div className="welcome-art" aria-hidden>
          <div className="stripe swim" /><div className="stripe bike" /><div className="stripe run" />
        </div>
        <div className="welcome-copy">
          <div className="logo">tandem<span>.</span></div>
          <h1>Train with people you actually know.</h1>
          <p>Run clubs, tri crews and local races in NYC, all in one place. Show up live, cheer each other on and get to the start line together.</p>
          <div className="how">
            <div><Users size={18} /> Join a crew or club near you</div>
            <div><MapPin size={18} /> See who’s training right now</div>
            <div><Sparkles size={18} /> Pick events worth training for</div>
          </div>
          <button className="btn primary big" onClick={next}>Get started</button>
          <button className="btn link demo-link" onClick={() => dispatch({ type: 'finishOnboarding', profile: { name: 'Max', focus: ['tri', 'run'], level: 'some', goal: 'event', eventId: 'nyc-tri', days: 5, units: 'mi', neighborhood: 'Williamsburg', connected: ['garmin', 'strava'], joinedGroups: ['hudson-703', 'bridge-runners'] } })}>Skip to a demo profile</button>
          <p className="fine">Takes about a minute. No race date required.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="onb">
      <div className="onb-top">
        <button className="icon-btn" onClick={back} aria-label="Back"><ArrowLeft size={20} /></button>
        <div className="progress"><div style={{ width: `${(step / (TOTAL - 1)) * 100}%` }} /></div>
        <span className="step-count">{step}/{TOTAL - 1}</span>
      </div>

      <div className="onb-body">
        {step === 1 && (
          <>
            <h2>What should your crew call you?</h2>
            <input className="field" autoFocus placeholder="First name" value={p.name} onChange={(e) => set({ name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && canNext && next()} />
          </>
        )}

        {step === 2 && (
          <>
            <h2>What are you training for, {p.name}?</h2>
            <p className="sub">Pick all that apply. Triathletes get swim, bike, run and brick sessions.</p>
            <div className="options">
              {focusOptions.map((o) => {
                const m = sportMeta[o.id]
                const on = p.focus.includes(o.id)
                return (
                  <button key={o.id} className={`option ${on ? 'on' : ''}`} onClick={() => set({ focus: toggle(p.focus, o.id) })}>
                    <span className="option-icon" style={{ background: m.color }}><m.Icon size={18} color="#fff" /></span>
                    <span className="option-text"><b>{o.title}</b><small>{o.sub}</small></span>
                    <span className="check">{on && <Check size={16} />}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2>Where are you at right now?</h2>
            <p className="sub">This sets your starting volume. You can change it any time.</p>
            <div className="options">
              {levels.map((o) => (
                <button key={o.id} className={`option ${p.level === o.id ? 'on' : ''}`} onClick={() => set({ level: o.id })}>
                  <span className="option-text"><b>{o.title}</b><small>{o.sub}</small></span>
                  <span className="check">{p.level === o.id && <Check size={16} />}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2>What would make this year a win?</h2>
            <p className="sub">No race on the calendar? That’s fine. Plenty of people start here.</p>
            <div className="options">
              {goals.map((o) => (
                <button key={o.id} className={`option ${p.goal === o.id ? 'on' : ''}`} onClick={() => set({ goal: o.id, eventId: o.id === 'event' ? p.eventId : null })}>
                  <span className="option-icon soft"><o.Icon size={18} /></span>
                  <span className="option-text"><b>{o.title}</b><small>{o.sub}</small></span>
                  <span className="check">{p.goal === o.id && <Check size={16} />}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h2>Pick an event to build toward</h2>
            <p className="sub">Events your friends are already doing are at the top.</p>
            <div className="options">
              {[...events].sort((a, b) => b.friendsGoing.length - a.friendsGoing.length).map((e) => (
                <button key={e.id} className={`option event ${p.eventId === e.id ? 'on' : ''}`} onClick={() => set({ eventId: e.id })}>
                  <span className="option-text">
                    <b>{e.name}</b>
                    <small>{e.type} · {e.date} · {e.weeksOut} weeks out</small>
                    <span className="friends-line"><AvatarStack ids={e.friendsGoing} size={20} /> {e.friendsGoing.length} friends going</span>
                  </span>
                  <span className="check">{p.eventId === e.id && <Check size={16} />}</span>
                </button>
              ))}
              <button className={`option ghost ${p.eventId === null ? 'on' : ''}`} onClick={() => set({ eventId: null })}>
                <span className="option-text"><b>I haven’t picked one yet</b><small>We’ll suggest some once you’re in</small></span>
              </button>
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <h2>Your week and your neighborhood</h2>
            <label className="label">Days a week you can train</label>
            <div className="seg">
              {[2, 3, 4, 5, 6].map((d) => <button key={d} className={p.days === d ? 'on' : ''} onClick={() => set({ days: d })}>{d}</button>)}
            </div>
            <label className="label">Distance units</label>
            <div className="seg two">
              <button className={p.units === 'mi' ? 'on' : ''} onClick={() => set({ units: 'mi' })}>Miles</button>
              <button className={p.units === 'km' ? 'on' : ''} onClick={() => set({ units: 'km' })}>Kilometers</button>
            </div>
            <label className="label">Where do you usually train from?</label>
            <div className="chips">
              {neighborhoods.map((n) => <button key={n} className={`chip ${p.neighborhood === n ? 'on' : ''}`} onClick={() => set({ neighborhood: n })}>{n}</button>)}
            </div>
            <p className="fine left"><MapPin size={12} /> New York City · more cities coming soon</p>
          </>
        )}

        {step === 7 && (
          <>
            <h2>Crews and clubs near {p.neighborhood}</h2>
            <p className="sub">Start with people you know. Groups with friends inside are first.</p>
            <div className="options">
              {suggested.map((g) => {
                const on = p.joinedGroups.includes(g.id)
                return (
                  <button key={g.id} className={`option group ${on ? 'on' : ''}`} onClick={() => set({ joinedGroups: toggle(p.joinedGroups, g.id) })}>
                    <span className="option-text">
                      <span className="row gap6"><SportChip sport={g.sport} /><small>{g.kind} · {g.size} members</small></span>
                      <b>{g.name}</b>
                      <span className="friends-line"><AvatarStack ids={g.friendsInside} size={20} /> {g.friendsInside.map(firstName).join(' & ')} {g.friendsInside.length > 1 ? 'are' : 'is'} in</span>
                    </span>
                    <span className={`join-pill ${on ? 'on' : ''}`}>{on ? 'Joined' : 'Join'}</span>
                  </button>
                )
              })}
            </div>
            <button className="btn ghost full" onClick={() => dispatch({ type: 'toast', text: 'Invite link copied (demo)' })}><Users size={16} /> Invite friends to start a crew</button>
          </>
        )}

        {step === 8 && (
          <>
            <h2>Connect your watch</h2>
            <p className="sub">Workouts log themselves and your crew sees them. Connect as many as you use.</p>
            <div className="wearables">
              {wearables.map((w) => {
                const on = p.connected.includes(w.id)
                return (
                  <button key={w.id} className={`wearable ${on ? 'on' : ''}`} onClick={() => connect(w.id)}>
                    <span className="w-logo" style={{ background: w.color }}><Watch size={18} color="#fff" /></span>
                    <b>{w.name}</b>
                    <small>{w.note}</small>
                    <span className={`w-state ${on ? 'on' : ''}`}>{connecting === w.id ? 'Connecting…' : on ? <><Check size={12} /> Connected</> : 'Connect'}</span>
                  </button>
                )
              })}
            </div>
            <p className="fine left">Demo only: no real accounts are linked.</p>
          </>
        )}

      </div>

      <div className="onb-foot">
        {step < 8 && (
          <>
            {step === 7 && p.joinedGroups.length === 0 && <button className="btn link" onClick={next}>Skip for now</button>}
            <button className="btn primary big" disabled={!canNext} onClick={next}>Continue <ChevronRight size={18} /></button>
          </>
        )}
        {step === 8 && (
          <>
            <PlanPreview p={p} />
            <button className="btn primary big" onClick={finish}>{p.connected.length ? 'Start training' : 'Skip and start training'} <ChevronRight size={18} /></button>
          </>
        )}
      </div>
    </div>
  )
}

function PlanPreview({ p }: { p: Profile }) {
  const week = buildWeek(p)
  return (
    <div className="plan-preview">
      <div className="pp-title">Your first week</div>
      <div className="pp-days">
        {week.map((d) => (
          <div key={d.day} className="pp-day">
            <span>{d.day[0]}</span>
            <i style={{ background: d.sport ? sportMeta[d.sport].color : 'var(--line)' }} />
          </div>
        ))}
      </div>
    </div>
  )
}
