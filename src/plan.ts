import type { Sport } from './data'
import type { Profile } from './store'

export interface PlanDay {
  id: string
  day: string // Mon..Sun
  date: string // ISO date
  sport: Sport | null
  title: string
  detail?: string
  miles?: number
  minutes?: number
  intensity?: 'easy' | 'steady' | 'hard' | 'long'
  withGroup?: string
  done?: boolean
}

export interface PlanWeek {
  label: string
  focus: string
  days: PlanDay[]
}

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const DAY_NAMES = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

// Which days of the week get a session for a given number of training days.
const pattern: Record<number, number[]> = {
  2: [2, 5],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [0, 1, 3, 5, 6],
  6: [0, 1, 2, 3, 5, 6],
}

const phases = [
  { label: 'Week 1', focus: 'Base: easy aerobic work and technique', load: 1 },
  { label: 'Week 2', focus: 'Build: a little more volume', load: 1.1 },
  { label: 'Week 3', focus: 'Build: first quality sessions', load: 1.2 },
  { label: 'Week 4', focus: 'Recover: lighter week to absorb training', load: 0.8 },
]

export function mondayOf(d = new Date()) {
  const m = new Date(d)
  m.setHours(0, 0, 0, 0)
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7))
  return m
}

export function todayIndex() {
  return (new Date().getDay() + 6) % 7
}

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function makeSession(sport: Sport | null, opts: { long?: boolean; load: number; quality?: boolean; groups?: string[] }): Omit<PlanDay, 'id' | 'day' | 'date'> {
  const { long, load, quality, groups = [] } = opts
  const r1 = (n: number) => +(n * load).toFixed(1)
  const r0 = (n: number) => Math.round(n * load)
  switch (sport) {
    case 'swim':
      return quality
        ? { sport, title: 'Swim intervals', detail: 'Warm up 300, then 8 × 100 at a strong pace with 20 sec rest, cool down 200', minutes: r0(45), intensity: 'hard', withGroup: groups.includes('hudson-703') ? 'Masters swim' : undefined }
        : { sport, title: 'Technique swim', detail: 'Drills for catch and breathing, then easy continuous swimming', minutes: r0(35), intensity: 'easy', withGroup: groups.includes('hudson-703') ? 'Masters swim' : undefined }
    case 'bike':
      return long
        ? { sport, title: 'Long ride', detail: 'Steady, conversational effort. Fuel every 45 minutes', miles: r0(30), intensity: 'long', withGroup: groups.includes('queens-ride') ? 'Queensboro Ride Co.' : undefined }
        : quality
          ? { sport, title: 'Tempo ride', detail: '3 × 8 min at a comfortably hard effort, 4 min easy between', miles: r0(18), intensity: 'hard' }
          : { sport, title: 'Endurance ride', detail: 'Easy spin, keep it steady', miles: r0(16), intensity: 'easy' }
    case 'run':
      return long
        ? { sport, title: 'Long run', detail: 'Easy pace the whole way. Walk breaks are fine', miles: r1(7), intensity: 'long', withGroup: groups.includes('harlem-run') ? 'Harlem Hills Run Crew' : undefined }
        : quality
          ? { sport, title: 'Hill repeats', detail: '6 × 60 sec uphill hard, jog back down', miles: r1(4.5), intensity: 'hard', withGroup: groups.includes('harlem-run') ? 'Harlem Hills Run Crew' : undefined }
          : { sport, title: 'Easy run', detail: 'Relaxed pace, you should be able to talk', miles: r1(4), intensity: 'easy', withGroup: groups.includes('bridge-runners') ? 'Bridge Runners' : undefined }
    case 'tri':
      return { sport, title: 'Brick: ride then run', detail: 'Ride 45 min steady, then run 15 min straight off the bike', minutes: r0(75), intensity: 'steady', withGroup: groups.includes('hudson-703') ? 'Hudson 70.3 Build' : undefined }
    case 'strength':
      return { sport, title: 'Strength and mobility', detail: 'Squats, lunges, core and hips. 30 minutes', minutes: 30, intensity: 'easy' }
    default:
      return { sport: null, title: 'Rest day', detail: 'Walk, stretch, sleep well' }
  }
}

function rotationFor(focus: Sport[]): Sport[] {
  if (focus.includes('tri')) return ['swim', 'run', 'bike', 'swim', 'tri', 'run']
  if (focus.length) return [...focus.flatMap((f) => [f, f]), 'strength']
  return ['run', 'run', 'strength']
}

export function buildPlan(p: Pick<Profile, 'focus' | 'days' | 'level' | 'joinedGroups'>, start = mondayOf()): PlanWeek[] {
  const base = p.level === 'serious' ? 1.4 : p.level === 'some' ? 1.1 : 0.8
  const days = pattern[p.days] ?? pattern[4]
  const rotation = rotationFor(p.focus)
  return phases.map((ph, w) => {
    let i = 0
    let qualityUsed = false
    const out: PlanDay[] = DAYS.map((day, idx) => {
      const date = new Date(start)
      date.setDate(start.getDate() + w * 7 + idx)
      const id = `w${w}-${day}`
      if (!days.includes(idx)) return { id, day, date: iso(date), ...makeSession(null, { load: 1 }) }
      let sport = rotation[i++ % rotation.length]
      const long = idx === 5 || (idx === 6 && !days.includes(5))
      // the long day is a ride for tri/cycling, a run otherwise
      if (long && (p.focus.includes('tri') || p.focus.includes('bike'))) sport = 'bike'
      if (long && sport === 'strength') sport = p.focus.includes('run') || !p.focus.length ? 'run' : sport
      const quality = w >= 2 && w < 3 && !long && !qualityUsed && (sport === 'run' || sport === 'swim' || sport === 'bike')
      if (quality) qualityUsed = true
      return { id, day, date: iso(date), ...makeSession(sport, { long, load: base * ph.load, quality, groups: p.joinedGroups }) }
    })
    return { label: ph.label, focus: ph.focus, days: out }
  })
}

// Back-compat helper used by onboarding preview
export function buildWeek(p: Pick<Profile, 'focus' | 'days' | 'level' | 'joinedGroups'>) {
  return buildPlan(p)[0].days
}

export function weekLoad(w: PlanWeek) {
  let mi = 0
  let min = 0
  for (const d of w.days) {
    if (d.miles) mi += d.miles
    if (d.minutes) min += d.minutes
  }
  return { mi: +mi.toFixed(1), min, sessions: w.days.filter((d) => d.sport).length }
}
