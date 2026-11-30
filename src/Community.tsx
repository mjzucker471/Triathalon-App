import { useEffect, useMemo, useState } from 'react'
import { CalendarCheck, Check, ChevronRight, MapPin, MessageCircle, Send, Trophy, Users, Waves } from 'lucide-react'
import { events, groups, members, ME_ID, spots, type Group, type RaceEvent, type Session } from './data'
import { useStore } from './store'
import { Avatar, AvatarStack, firstName, LiveDot, Sheet, SportChip, sportMeta } from './ui'
import Feed from './Feed'

export type Seg = 'feed' | 'live' | 'groups' | 'events' | 'spots'

function status(s: Session) {
  if (s.startsInMin < 0 && s.startsInMin > -s.durationMin) return { label: 'LIVE', cls: 'live', checkable: true }
  if (s.startsInMin >= 0 && s.startsInMin <= 60) return { label: `in ${s.startsInMin} min`, cls: 'soon', checkable: s.startsInMin <= 15 }
  return { label: `${s.day} ${s.time}`, cls: 'later', checkable: false }
}

export default function Community({ openGroupId, clearOpen, initialSeg = 'feed' }: { openGroupId?: string; clearOpen: () => void; initialSeg?: Seg }) {
  const [seg, setSeg] = useState<Seg>(initialSeg)
  useEffect(() => { setSeg(initialSeg) }, [initialSeg])
  const [groupId, setGroupId] = useState<string | null>(openGroupId ?? null)
  const [eventId, setEventId] = useState<string | null>(null)

  useEffect(() => { if (openGroupId) setGroupId(openGroupId) }, [openGroupId])

  const group = groups.find((g) => g.id === groupId)
  const event = events.find((e) => e.id === eventId)

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow"><MapPin size={12} /> New York City</p>
          <h1>Community</h1>
        </div>
      </header>

      <div className="segmented">
        {([['feed', 'Feed'], ['live', 'Live'], ['groups', 'Clubs'], ['events', 'Events'], ['spots', 'Spots']] as [Seg, string][]).map(([id, label]) => (
          <button key={id} className={seg === id ? 'on' : ''} onClick={() => setSeg(id)}>{id === 'live' && <LiveDot />}{label}</button>
        ))}
      </div>

      {seg === 'feed' && <Feed embedded />}
      {seg === 'live' && <LiveNow openGroup={setGroupId} />}
      {seg === 'groups' && <GroupList openGroup={setGroupId} />}
      {seg === 'events' && <EventList openEvent={setEventId} />}
      {seg === 'spots' && <SpotList />}

      <Sheet open={!!group} onClose={() => { setGroupId(null); clearOpen() }} title={group?.name}>
        {group && <GroupDetail g={group} openEvent={(id) => { setGroupId(null); setEventId(id) }} />}
      </Sheet>
      <Sheet open={!!event} onClose={() => setEventId(null)} title={event?.name}>
        {event && <EventDetail e={event} openGroup={(id) => { setEventId(null); setGroupId(id) }} />}
      </Sheet>
    </div>
  )
}

function NycMap({ onPin }: { onPin: (groupId: string) => void }) {
  return (
    <div className="map">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-label="Map of NYC with live sessions">
        <rect width="100" height="100" className="water" />
        <path className="land" d="M0 0 H29 L27 30 L26 52 L30 70 L18 82 L0 86 Z" />
        <path className="land" d="M44 0 H82 L78 12 L56 18 L48 9 Z" />
        <path className="land" d="M40 6 L48 10 L51 28 L47 46 L43 60 L38 63 L34 50 L32 34 L36 16 Z" />
        <path className="land" d="M55 22 L80 14 L100 22 V60 L82 60 L70 52 L58 47 L53 33 Z" />
        <path className="land" d="M50 55 L70 53 L82 62 L80 86 L66 95 L48 93 L44 78 L46 63 Z" />
        <path className="park" d="M40 22 L45 21 L47 31 L42 32 Z" />
        <path className="park" d="M52 72 L58 71 L59 78 L53 79 Z" />
        <text x="12" y="40" className="map-label">NJ</text>
        <text x="34.5" y="55" className="map-label">MANHATTAN</text>
        <text x="76" y="40" className="map-label">QUEENS</text>
        <text x="60" y="84" className="map-label">BROOKLYN</text>
        {spots.map((s) => <circle key={s.id} cx={s.x} cy={s.y} r="1.1" className="spot-pin" />)}
      </svg>
      {groups.map((g) => {
        const live = g.sessions.some((s) => status(s).cls === 'live')
        const soon = g.sessions.some((s) => status(s).cls === 'soon')
        if (!live && !soon) return null
        const s = g.sessions.find((x) => status(x).cls !== 'later')!
        return (
          <button key={g.id} className={`map-pin ${live ? 'live' : 'soon'}`} style={{ left: `${g.x}%`, top: `${g.y}%`, ['--c' as string]: sportMeta[g.sport].color }} onClick={() => onPin(g.id)}>
            <span className="pulse" />
            <span className="pin-label"><AvatarStack ids={s.going} size={16} max={3} /> {live ? 'Live' : status(s).label}</span>
          </button>
        )
      })}
    </div>
  )
}

function SessionActions({ s }: { s: Session }) {
  const { state, dispatch } = useStore()
  const st = status(s)
  const checked = state.checkins.includes(s.id)
  const going = state.rsvps.includes(s.id)
  if (checked) return <span className="pill ok"><Check size={14} /> Checked in</span>
  if (st.checkable) return <button className="btn small primary" onClick={(e) => { e.stopPropagation(); dispatch({ type: 'checkin', sessionId: s.id }) }}><MapPin size={14} /> Check in</button>
  return (
    <button className={`btn small ${going ? 'ghost on' : 'outline'}`} onClick={(e) => { e.stopPropagation(); dispatch({ type: 'toggleRsvp', sessionId: s.id }) }}>
      {going ? <><Check size={14} /> Going</> : <><CalendarCheck size={14} /> RSVP</>}
    </button>
  )
}

function LiveNow({ openGroup }: { openGroup: (id: string) => void }) {
  const { state } = useStore()
  const rows = useMemo(() => groups.flatMap((g) => g.sessions.map((s) => ({ g, s }))).sort((a, b) => a.s.startsInMin - b.s.startsInMin), [])
  const out = rows.filter((r) => status(r.s).cls === 'live').flatMap((r) => r.s.going)
  return (
    <>
      <NycMap onPin={openGroup} />
      <p className="map-caption"><LiveDot /> <b>{new Set(out).size} friends</b> are training right now</p>
      <div className="list">
        {rows.filter((r) => status(r.s).cls !== 'later').map(({ g, s }) => {
          const st = status(s)
          const going = [...s.going, ...(state.rsvps.includes(s.id) || state.checkins.includes(s.id) ? [ME_ID] : [])]
          return (
            <div key={s.id} className="session-row" onClick={() => openGroup(g.id)} role="button">
              <span className={`badge ${st.cls}`}>{st.label}</span>
              <div className="sr-main">
                <b>{s.title}</b>
                <small>{g.name} · {s.location}</small>
                <span className="friends-line"><AvatarStack ids={going} size={20} /> {going.map(firstName).slice(0, 2).join(', ')}{going.length > 2 ? ` +${going.length - 2}` : ''}</span>
              </div>
              <SessionActions s={s} />
            </div>
          )
        })}
      </div>
      <h3 className="section-title">Later this week</h3>
      <div className="list">
        {rows.filter((r) => status(r.s).cls === 'later').map(({ g, s }) => (
          <div key={s.id} className="session-row" onClick={() => openGroup(g.id)} role="button">
            <span className="badge later">{s.day}<br />{s.time}</span>
            <div className="sr-main">
              <b>{s.title}</b>
              <small>{g.name}</small>
              <span className="friends-line"><AvatarStack ids={s.going} size={20} /> {s.going.length} going</span>
            </div>
            <SessionActions s={s} />
          </div>
        ))}
      </div>
    </>
  )
}

function GroupCard({ g, onOpen }: { g: Group; onOpen: () => void }) {
  const { state } = useStore()
  const joined = state.profile.joinedGroups.includes(g.id)
  const live = g.sessions.some((s) => status(s).cls === 'live')
  return (
    <button className="group-card" onClick={onOpen}>
      <div className="gc-band" style={{ background: sportMeta[g.sport].color }} />
      <div className="gc-body">
        <div className="row between">
          <span className="row gap6"><SportChip sport={g.sport} /><small className="muted">{g.kind}</small></span>
          {live ? <span className="badge live">LIVE</span> : joined && <span className="pill ok small"><Check size={12} /> Member</span>}
        </div>
        <b>{g.name}</b>
        <small className="muted">{g.neighborhood} · {g.size} {g.size <= 20 ? 'people · small group' : 'members'}</small>
        <span className="friends-line"><AvatarStack ids={g.friendsInside} size={20} /> {g.friendsInside.map(firstName).join(' & ')} {g.friendsInside.length > 1 ? 'are' : 'is'} in</span>
      </div>
    </button>
  )
}

function GroupList({ openGroup }: { openGroup: (id: string) => void }) {
  const { state } = useStore()
  const mine = groups.filter((g) => state.profile.joinedGroups.includes(g.id))
  const rest = groups.filter((g) => !state.profile.joinedGroups.includes(g.id))
  const kinds = ['All', 'Crew', 'Run club', 'Tri training group', 'Swim group', 'Ride group']
  const [kind, setKind] = useState('All')
  return (
    <>
      {mine.length > 0 && (<><h3 className="section-title">Your groups</h3><div className="grid">{mine.map((g) => <GroupCard key={g.id} g={g} onOpen={() => openGroup(g.id)} />)}</div></>)}
      <h3 className="section-title">Find your people</h3>
      <div className="chips scroll">{kinds.map((k) => <button key={k} className={`chip ${kind === k ? 'on' : ''}`} onClick={() => setKind(k)}>{k === 'Tri training group' ? 'Half Ironman & tri' : k === 'Crew' ? 'Friend crews' : k}</button>)}</div>
      <div className="grid">{rest.filter((g) => kind === 'All' || g.kind === kind).map((g) => <GroupCard key={g.id} g={g} onOpen={() => openGroup(g.id)} />)}</div>
      <div className="card cta">
        <Users size={20} />
        <div><b>Start a crew</b><p>Small groups of friends stick with it longer. Invite 3 to 8 people and train for one event together.</p></div>
        <ChevronRight size={18} />
      </div>
    </>
  )
}

function GroupDetail({ g, openEvent }: { g: Group; openEvent: (id: string) => void }) {
  const { state, dispatch } = useStore()
  const [tab, setTab] = useState<'schedule' | 'chat'>(g.sessions.some((s) => status(s).cls === 'live') ? 'chat' : 'schedule')
  const [msg, setMsg] = useState('')
  const joined = state.profile.joinedGroups.includes(g.id)
  const target = events.find((e) => e.id === g.targetEventId)
  const chat = state.chats[g.id] ?? []
  const send = () => { if (!msg.trim()) return; dispatch({ type: 'chat', groupId: g.id, text: msg.trim() }); setMsg('') }

  return (
    <div className="group-detail">
      <div className="row gap6 wrap">
        <SportChip sport={g.sport} />
        {g.vibe.map((v) => <span key={v} className="tag">{v}</span>)}
      </div>
      <p>{g.blurb}</p>
      <div className="row between">
        <span className="friends-line"><AvatarStack ids={g.friendsInside} size={24} /> {g.friendsInside.map(firstName).join(' & ')} + {g.size - g.friendsInside.length} others</span>
        <button className={`btn small ${joined ? 'ghost on' : 'primary'}`} onClick={() => dispatch({ type: 'joinGroup', groupId: g.id })}>{joined ? <><Check size={14} /> Joined</> : 'Join'}</button>
      </div>
      {target && (
        <button className="target" onClick={() => openEvent(target.id)}>
          <Trophy size={16} /> Training together for <b>{target.name}</b> · {target.weeksOut} wks <ChevronRight size={16} />
        </button>
      )}
      <div className="segmented small">
        <button className={tab === 'schedule' ? 'on' : ''} onClick={() => setTab('schedule')}><CalendarCheck size={14} /> Schedule</button>
        <button className={tab === 'chat' ? 'on' : ''} onClick={() => setTab('chat')}><MessageCircle size={14} /> Group chat</button>
      </div>
      {tab === 'schedule' ? (
        <div className="list">
          {g.sessions.map((s) => {
            const st = status(s)
            return (
              <div key={s.id} className="session-row">
                <span className={`badge ${st.cls}`}>{st.cls === 'later' ? <>{s.day}<br />{s.time}</> : st.label}</span>
                <div className="sr-main">
                  <b>{s.title}</b>
                  <small>{s.location}{s.pace ? ` · ${s.pace}` : ''}</small>
                  <span className="friends-line"><AvatarStack ids={s.going} size={20} /> {s.going.length} going</span>
                </div>
                <SessionActions s={s} />
              </div>
            )
          })}
        </div>
      ) : (
        <div className="chat">
          {g.sessions.some((s) => status(s).cls === 'live') && <div className="chat-banner"><LiveDot /> Session is live. Messages go to everyone out there.</div>}
          <div className="chat-msgs">
            {chat.map((m) => (
              <div key={m.id} className={`msg ${m.from === ME_ID ? 'me' : ''}`}>
                {m.from !== ME_ID && <Avatar id={m.from} size={26} />}
                <div><small>{m.from === ME_ID ? 'You' : members[m.from].name.split(' ')[0]} · {m.time}</small><p>{m.text}</p></div>
              </div>
            ))}
            {chat.length === 0 && <p className="muted center">No messages yet. Say hi!</p>}
          </div>
          <div className="composer-row">
            <input className="field" placeholder={joined ? 'Message the group' : 'Join to chat with the group'} disabled={!joined} value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
            <button className="icon-btn primary" disabled={!joined || !msg.trim()} onClick={send} aria-label="Send"><Send size={18} /></button>
          </div>
        </div>
      )}
    </div>
  )
}

function EventList({ openEvent }: { openEvent: (id: string) => void }) {
  const sorted = [...events].sort((a, b) => b.friendsGoing.length - a.friendsGoing.length)
  return (
    <>
      <p className="sub">Events that matter: the ones your friends are doing, close to home, with a group to train with.</p>
      <div className="list">
        {sorted.map((e) => (
          <button key={e.id} className="event-card" onClick={() => openEvent(e.id)}>
            <div className="ec-date"><b>{e.date.split(' ')[0]}</b><span>{e.date.split(' ')[1].replace(',', '')}</span></div>
            <div className="ec-main">
              <small className="muted">{e.type}{e.local ? ' · NYC' : ''}</small>
              <b>{e.name}</b>
              <span className="friends-line"><AvatarStack ids={e.friendsGoing} size={20} /> {e.friendsGoing.length} friends going</span>
              {e.trainingGroupId && <span className="tg"><Users size={12} /> Training group: {groups.find((g) => g.id === e.trainingGroupId)!.name}</span>}
            </div>
            <ChevronRight size={18} className="muted" />
          </button>
        ))}
      </div>
    </>
  )
}

function EventDetail({ e, openGroup }: { e: RaceEvent; openGroup: (id: string) => void }) {
  const { state, dispatch } = useStore()
  const training = state.profile.eventId === e.id
  const tg = groups.find((g) => g.id === e.trainingGroupId)
  const train = () => {
    dispatch({ type: 'updateProfile', patch: { eventId: e.id, joinedGroups: tg && !state.profile.joinedGroups.includes(tg.id) ? [...state.profile.joinedGroups, tg.id] : state.profile.joinedGroups } })
    dispatch({ type: 'toast', text: `Your plan now builds toward ${e.name}` })
  }
  return (
    <div className="group-detail">
      <p className="muted">{e.type} · {e.date} · {e.location}</p>
      <div className="dist">{e.distances}</div>
      <p>{e.why}</p>
      <div className="stat-row">
        <div><b>{e.weeksOut}</b><small>weeks out</small></div>
        <div><b>{e.friendsGoing.length}</b><small>friends going</small></div>
        <div><b>{tg ? tg.size : '–'}</b><small>in training group</small></div>
      </div>
      <span className="friends-line"><AvatarStack ids={e.friendsGoing} size={26} /> {e.friendsGoing.map(firstName).join(', ')}</span>
      {tg && (
        <button className="target" onClick={() => openGroup(tg.id)}>
          <Users size={16} /> Train with <b>{tg.name}</b> <ChevronRight size={16} />
        </button>
      )}
      <button className={`btn big full ${training ? 'ghost on' : 'primary'}`} onClick={train} disabled={training}>
        {training ? <><Check size={18} /> You’re training for this</> : 'Train for this'}
      </button>
    </div>
  )
}

function SpotList() {
  return (
    <>
      <p className="sub">Where NYC triathletes swim, ride and run.</p>
      <div className="list">
        {spots.map((s) => (
          <div key={s.id} className="spot-row">
            <span className="spot-icon">{s.kind === 'Pool' || s.kind === 'Open water' ? <Waves size={18} /> : <MapPin size={18} />}</span>
            <div><b>{s.name}</b><small>{s.kind} · {s.detail}</small></div>
          </div>
        ))}
      </div>
    </>
  )
}
