import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react'
import { chats as seedChats, ME_ID, seedPosts, type ChatMessage, type FunnelStepId, type Post, type Sport } from './data'
import { buildPlan, todayIndex, type PlanWeek } from './plan'
import { seedListings, type Listing } from './shopData'

export interface BagItem { key: string; kind: 'product' | 'listing'; id: string; size?: string; qty: number }

export interface CoachMsg {
  id: string
  from: 'coach' | 'me'
  text: string
  changes?: string[]
  undo?: PlanWeek[] // plan before this change
  undone?: boolean
}

export interface Profile {
  name: string
  focus: Sport[]
  level: string
  goal: string
  eventId: string | null
  days: number
  units: 'mi' | 'km'
  neighborhood: string
  connected: string[]
  joinedGroups: string[]
}

export interface State {
  onboarded: boolean
  profile: Profile
  funnel: FunnelStepId[]
  workoutsDone: number
  rsvps: string[] // session ids
  checkins: string[] // session ids
  posts: Post[]
  chats: Record<string, ChatMessage[]>
  plan: PlanWeek[]
  coach: CoachMsg[]
  bag: BagItem[]
  listings: Listing[]
  orders: number
  toast: string | null
}

const emptyProfile: Profile = {
  name: '', focus: [], level: '', goal: '', eventId: null, days: 4, units: 'mi',
  neighborhood: 'Williamsburg', connected: [], joinedGroups: [],
}

const initial: State = {
  onboarded: false,
  profile: emptyProfile,
  funnel: [],
  workoutsDone: 0,
  rsvps: [],
  checkins: [],
  posts: seedPosts,
  chats: seedChats,
  plan: [],
  coach: [],
  bag: [],
  listings: seedListings,
  orders: 0,
  toast: null,
}

type Action =
  | { type: 'finishOnboarding'; profile: Profile }
  | { type: 'updateProfile'; patch: Partial<Profile> }
  | { type: 'completeWorkout' }
  | { type: 'toggleRsvp'; sessionId: string }
  | { type: 'checkin'; sessionId: string }
  | { type: 'joinGroup'; groupId: string }
  | { type: 'post'; post: Post }
  | { type: 'kudos'; postId: string }
  | { type: 'comment'; postId: string; text: string }
  | { type: 'chat'; groupId: string; text: string }
  | { type: 'toast'; text: string | null }
  | { type: 'setPlan'; plan: PlanWeek[] }
  | { type: 'coachMsg'; msg: CoachMsg }
  | { type: 'undoCoach'; id: string }
  | { type: 'addToBag'; item: Omit<BagItem, 'qty' | 'key'> }
  | { type: 'bagQty'; key: string; delta: number }
  | { type: 'checkout' }
  | { type: 'listItem'; listing: Listing }
  | { type: 'reset' }

function addStep(funnel: FunnelStepId[], step: FunnelStepId) {
  return funnel.includes(step) ? funnel : [...funnel, step]
}

function nowLabel() {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'finishOnboarding': {
      const funnel = a.profile.connected.length ? addStep(s.funnel, 'connect') : s.funnel
      return { ...s, onboarded: true, profile: a.profile, funnel, plan: buildPlan(a.profile), coach: [] }
    }
    case 'updateProfile': {
      const profile = { ...s.profile, ...a.patch }
      const funnel = profile.connected.length ? addStep(s.funnel, 'connect') : s.funnel
      return { ...s, profile, funnel }
    }
    case 'completeWorkout': {
      const n = s.workoutsDone + 1
      let funnel = addStep(s.funnel, 'workout1')
      if (n >= 2) funnel = addStep(funnel, 'workout2')
      const plan = s.plan.map((w, wi) => wi !== 0 ? w : { ...w, days: w.days.map((d, di) => (di === todayIndex() ? { ...d, done: true } : d)) })
      return { ...s, plan, workoutsDone: n, funnel, toast: n === 1 ? 'First workout logged. Nice start! 🎉' : 'Workout logged 💪' }
    }
    case 'toggleRsvp': {
      const has = s.rsvps.includes(a.sessionId)
      return { ...s, rsvps: has ? s.rsvps.filter((x) => x !== a.sessionId) : [...s.rsvps, a.sessionId], toast: has ? null : 'You’re going. We’ll remind you an hour before.' }
    }
    case 'checkin': {
      if (s.checkins.includes(a.sessionId)) return s
      const n = s.workoutsDone + 1
      let funnel = addStep(s.funnel, 'workout1')
      if (n >= 2) funnel = addStep(funnel, 'workout2')
      return {
        ...s,
        checkins: [...s.checkins, a.sessionId],
        rsvps: s.rsvps.includes(a.sessionId) ? s.rsvps : [...s.rsvps, a.sessionId],
        workoutsDone: n, funnel,
        toast: 'Checked in! Your crew can see you’re here.',
      }
    }
    case 'joinGroup': {
      const joined = s.profile.joinedGroups.includes(a.groupId)
      return {
        ...s,
        profile: { ...s.profile, joinedGroups: joined ? s.profile.joinedGroups.filter((g) => g !== a.groupId) : [...s.profile.joinedGroups, a.groupId] },
        toast: joined ? null : 'Joined. Say hi in the group chat 👋',
      }
    }
    case 'post':
      return { ...s, posts: [a.post, ...s.posts], funnel: addStep(s.funnel, 'share'), toast: 'Posted to your feed' }
    case 'kudos':
      return {
        ...s,
        posts: s.posts.map((p) => p.id !== a.postId ? p : { ...p, kudos: p.kudos.includes(ME_ID) ? p.kudos.filter((k) => k !== ME_ID) : [...p.kudos, ME_ID] }),
      }
    case 'comment': {
      const post = s.posts.find((p) => p.id === a.postId)
      const funnel = post && post.from !== ME_ID ? addStep(s.funnel, 'comment') : s.funnel
      return {
        ...s,
        funnel,
        posts: s.posts.map((p) => p.id !== a.postId ? p : { ...p, comments: [...p.comments, { id: crypto.randomUUID(), from: ME_ID, text: a.text }] }),
      }
    }
    case 'chat':
      return {
        ...s,
        chats: { ...s.chats, [a.groupId]: [...(s.chats[a.groupId] ?? []), { id: crypto.randomUUID(), from: ME_ID, text: a.text, time: nowLabel() }] },
      }
    case 'toast':
      return { ...s, toast: a.text }
    case 'addToBag': {
      const key = `${a.item.kind}:${a.item.id}:${a.item.size ?? ''}`
      const ex = s.bag.find((b) => b.key === key)
      if (ex && a.item.kind === 'listing') return { ...s, toast: 'Already in your bag' }
      const bag = ex ? s.bag.map((b) => (b.key === key ? { ...b, qty: b.qty + 1 } : b)) : [...s.bag, { ...a.item, key, qty: 1 }]
      return { ...s, bag, toast: 'Added to your bag' }
    }
    case 'bagQty':
      return { ...s, bag: s.bag.map((b) => (b.key === a.key ? { ...b, qty: b.qty + a.delta } : b)).filter((b) => b.qty > 0) }
    case 'checkout': {
      const sold = new Set(s.bag.filter((b) => b.kind === 'listing').map((b) => b.id))
      return { ...s, bag: [], orders: s.orders + 1, listings: s.listings.filter((l) => !sold.has(l.id)), toast: 'Order placed (demo). Nothing was charged.' }
    }
    case 'listItem':
      return { ...s, listings: [a.listing, ...s.listings], toast: 'Your listing is live' }
    case 'setPlan':
      return { ...s, plan: a.plan }
    case 'coachMsg':
      return { ...s, coach: [...s.coach, a.msg] }
    case 'undoCoach': {
      const m = s.coach.find((c) => c.id === a.id)
      if (!m?.undo) return s
      return { ...s, plan: m.undo, coach: s.coach.map((c) => (c.id === a.id ? { ...c, undone: true } : c)), toast: 'Change undone' }
    }
    case 'reset':
      return initial
  }
}

const KEY = 'brick-prototype-v2'

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const st: State = { ...initial, ...JSON.parse(raw), toast: null }
      if (st.onboarded && !st.plan.length) st.plan = buildPlan(st.profile)
      if (!st.listings) st.listings = seedListings
      return st
    }
  } catch {
    /* storage unavailable; fall back to demo state */
  }
  return initial
}

const Ctx = createContext<{ state: State; dispatch: (a: Action) => void } | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...state, toast: null }))
    } catch {
      /* ignore */
    }
  }, [state])
  useEffect(() => {
    if (!state.toast) return
    const t = setTimeout(() => dispatch({ type: 'toast', text: null }), 2600)
    return () => clearTimeout(t)
  }, [state.toast])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export function useStore() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useStore outside provider')
  return c
}

export function fmtDist(mi: number, units: 'mi' | 'km') {
  return units === 'mi' ? `${mi.toFixed(1)} mi` : `${(mi * 1.609).toFixed(1)} km`
}
