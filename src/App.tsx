import { useState } from 'react'
import { Activity, Check, RotateCcw, ShoppingBag, User, Users, Watch } from 'lucide-react'
import { events, groups, wearables } from './data'
import { StoreProvider, useStore } from './store'
import Onboarding from './Onboarding'
import Training, { type Tab } from './Today'
import Community, { type Seg } from './Community'
import Shop from './Shop'
import { Avatar } from './ui'
import { CoachButton, CoachPanel } from './Coach'
import { ME_ID } from './data'

function Me() {
  const { state, dispatch } = useStore()
  const { profile } = state
  const event = events.find((e) => e.id === profile.eventId)
  const toggle = (id: string) => dispatch({ type: 'updateProfile', patch: { connected: profile.connected.includes(id) ? profile.connected.filter((x) => x !== id) : [...profile.connected, id] } })
  return (
    <div className="page">
      <header className="page-head me-head">
        <Avatar id={ME_ID} size={56} />
        <div><h1>{profile.name}</h1><p className="muted">{profile.neighborhood}, NYC{event ? ` · training for ${event.name}` : ''}</p></div>
      </header>
      <div className="stat-row card">
        <div><b>{state.workoutsDone}</b><small>workouts</small></div>
        <div><b>{profile.joinedGroups.length}</b><small>groups</small></div>
        <div><b>{state.checkins.length}</b><small>check-ins</small></div>
      </div>
      <section className="card">
        <h3>Connected apps and watches</h3>
        <div className="wearables compact">
          {wearables.map((w) => {
            const on = profile.connected.includes(w.id)
            return (
              <button key={w.id} className={`wearable ${on ? 'on' : ''}`} onClick={() => toggle(w.id)}>
                <span className="w-logo" style={{ background: w.color }}><Watch size={16} color="#fff" /></span>
                <b>{w.name}</b>
                <span className={`w-state ${on ? 'on' : ''}`}>{on ? <><Check size={12} /> Connected</> : 'Connect'}</span>
              </button>
            )
          })}
        </div>
      </section>
      <section className="card">
        <h3>Units</h3>
        <div className="seg two">
          <button className={profile.units === 'mi' ? 'on' : ''} onClick={() => dispatch({ type: 'updateProfile', patch: { units: 'mi' } })}>Miles</button>
          <button className={profile.units === 'km' ? 'on' : ''} onClick={() => dispatch({ type: 'updateProfile', patch: { units: 'km' } })}>Kilometers</button>
        </div>
      </section>
      <section className="card">
        <h3>Your groups</h3>
        {profile.joinedGroups.length === 0 && <p className="muted">None yet. Find one in Community.</p>}
        <ul className="plain">{profile.joinedGroups.map((id) => <li key={id}>{groups.find((g) => g.id === id)?.name}</li>)}</ul>
      </section>
      <button className="btn ghost full" onClick={() => dispatch({ type: 'reset' })}><RotateCcw size={16} /> Restart the demo from onboarding</button>
      <p className="fine">Tandem prototype · sample data only</p>
    </div>
  )
}

function Shell() {
  const { state } = useStore()
  const [tab, setTab] = useState<Tab>('training')
  const [seg, setSeg] = useState<Seg>('feed')
  const [openGroup, setOpenGroup] = useState<string | undefined>()
  const [coachOpen, setCoachOpen] = useState(false)
  const go = (t: Tab, groupId?: string, sg?: Seg) => { setTab(t); setOpenGroup(groupId); setSeg(sg ?? 'feed'); document.querySelector('.screen')?.scrollTo(0, 0) }

  return (
    <div className="device">
      <div className="screen">
        {!state.onboarded ? <Onboarding /> : (
          <>
            {tab === 'training' && <Training go={go} openCoach={() => setCoachOpen(true)} />}
            {tab === 'community' && <Community openGroupId={openGroup} initialSeg={seg} clearOpen={() => setOpenGroup(undefined)} />}
            {tab === 'shop' && <Shop />}
            {tab === 'me' && <Me />}
          </>
        )}
        {state.toast && <div className="toast">{state.toast}</div>}
      </div>
      {state.onboarded && !coachOpen && <CoachButton onOpen={() => setCoachOpen(true)} />}
      <CoachPanel open={coachOpen} onClose={() => setCoachOpen(false)} />
      {state.onboarded && (
        <nav className="tabbar">
          {([['training', 'Training', Activity], ['community', 'Community', Users], ['shop', 'Shop', ShoppingBag], ['me', 'Me', User]] as const).map(([id, label, Icon]) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => go(id)}>
              <Icon size={22} strokeWidth={tab === id ? 2.5 : 2} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
