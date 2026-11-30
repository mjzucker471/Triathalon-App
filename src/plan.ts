import type { Sport } from './data'
import type { Profile } from './store'

export interface PlanDay {
  day: string
  sport: Sport | null
  title: string
  miles?: number
  minutes?: number
  withGroup?: string
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Which days of the week get a session for a given number of training days.
const pattern: Record<number, number[]> = {
  2: [1, 5],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [0, 1, 3, 5, 6],
  6: [0, 1, 2, 3, 5, 6],
}

export function buildWeek(p: Pick<Profile, 'focus' | 'days' | 'level' | 'joinedGroups'>): PlanDay[] {
  const scale = p.level === 'serious' ? 1.5 : p.level === 'some' ? 1.15 : 0.8
  const tri = p.focus.includes('tri')
  const rotation: Sport[] = tri
    ? ['swim', 'run', 'bike', 'swim', 'tri', 'run']
    : p.focus.length
      ? p.focus.flatMap((f) => [f, f]).concat('strength')
      : ['run', 'run', 'strength']
  const days = pattern[p.days] ?? pattern[4]
  let i = 0
  return DAYS.map((day, idx) => {
    if (!days.includes(idx)) return { day, sport: null, title: 'Rest or easy walk' }
    const sport = rotation[i++ % rotation.length]
    const sat = idx === 5
    switch (sport) {
      case 'swim':
        return { day, sport, title: 'Technique swim', minutes: Math.round(35 * scale), withGroup: p.joinedGroups.includes('hudson-703') ? 'Masters swim' : undefined }
      case 'bike':
        return { day, sport, title: sat ? 'Long ride' : 'Endurance ride', miles: Math.round((sat ? 30 : 16) * scale) }
      case 'run':
        return { day, sport, title: sat ? 'Long run' : 'Easy run', miles: +((sat ? 7 : 4) * scale).toFixed(1), withGroup: p.joinedGroups.includes('bridge-runners') && idx === 1 ? 'Bridge Runners' : undefined }
      case 'tri':
        return { day, sport, title: 'Brick: ride then run', minutes: Math.round(75 * scale), withGroup: p.joinedGroups.includes('hudson-703') ? 'Hudson 70.3 Build' : undefined }
      default:
        return { day, sport, title: 'Strength and mobility', minutes: 30 }
    }
  })
}
