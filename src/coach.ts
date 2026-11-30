// A rule-based coach for the prototype. It reads plain-language requests and edits the plan.
// In production this would be an LLM with the same "edit the plan" tools.
import { events, type Sport } from './data'
import { DAY_NAMES, DAYS, makeSession, todayIndex, type PlanDay, type PlanWeek, buildPlan } from './plan'
import type { Profile } from './store'

export interface CoachResult {
  reply: string
  plan?: PlanWeek[]
  profilePatch?: Partial<Profile>
  changes?: string[]
}

export const coachSuggestions = [
  'I’m feeling tired, make this week easier',
  'Move my long ride to Sunday',
  'I’m traveling Thursday to Saturday',
  'Add a swim on Wednesday',
  'Push me harder next week',
  'Why is today’s workout what it is?',
]

const sportWords: [RegExp, Sport][] = [
  [/\b(swim|swimming|pool|open water)\b/, 'swim'],
  [/\b(ride|bike|biking|cycling|cycle|spin)\b/, 'bike'],
  [/\b(run|running|jog)\b/, 'run'],
  [/\b(brick)\b/, 'tri'],
  [/\b(strength|gym|weights|lift|lifting|core|mobility)\b/, 'strength'],
]

function sportIn(t: string): Sport | null {
  for (const [re, s] of sportWords) if (re.test(t)) return s
  return null
}

function sportsIn(t: string): Sport[] {
  const found: { s: Sport; at: number }[] = []
  for (const [re, s] of sportWords) {
    const m = t.match(re)
    if (m && m.index !== undefined) found.push({ s, at: m.index })
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.s)
}

// returns day indexes (0=Mon) mentioned, in order
function daysIn(t: string): number[] {
  const out: { i: number; at: number }[] = []
  DAY_NAMES.forEach((n, i) => {
    const re = new RegExp(`\\b(${n}|${n.slice(0, 3)})\\b`)
    const m = t.match(re)
    if (m && m.index !== undefined) out.push({ i, at: m.index })
  })
  const today = t.match(/\btoday\b/)
  if (today?.index !== undefined) out.push({ i: todayIndex(), at: today.index })
  const tom = t.match(/\btomorrow\b/)
  if (tom?.index !== undefined) out.push({ i: (todayIndex() + 1) % 7, at: tom.index })
  return out.sort((a, b) => a.at - b.at).map((o) => o.i)
}

function clone(plan: PlanWeek[]): PlanWeek[] {
  return plan.map((w) => ({ ...w, days: w.days.map((d) => ({ ...d })) }))
}

function scaleDay(d: PlanDay, f: number) {
  if (d.miles) d.miles = +(d.miles * f).toFixed(1)
  if (d.minutes) d.minutes = Math.max(20, Math.round(d.minutes * f))
}

function label(d: PlanDay) {
  return `${d.day}: ${d.title}`
}

function setDay(target: PlanDay, src: Omit<PlanDay, 'id' | 'day' | 'date'>) {
  const { id, day, date, done } = target
  Object.keys(target).forEach((k) => delete (target as unknown as Record<string, unknown>)[k])
  Object.assign(target, src, { id, day, date, done })
}

export function coachReply(input: string, plan: PlanWeek[], profile: Profile): CoachResult {
  const t = input.toLowerCase().trim()
  const ti = todayIndex()
  const weekIdx = /\bnext week\b/.test(t) ? 1 : 0
  const p = clone(plan)
  const week = p[weekIdx]
  const upcoming = week.days.filter((_, i) => weekIdx > 0 || i >= ti)
  const changes: string[] = []

  // ---- greetings / help
  if (/^(hi|hey|hello|yo|sup)\b/.test(t) || /\bhelp\b|what can you/.test(t)) {
    return { reply: `Hey ${profile.name || 'there'}! I’m your coach. Tell me how you’re feeling or what changed this week, and I’ll adjust your plan. Try “make this week easier”, “move my long ride to Sunday” or “I’m traveling Thursday”.` }
  }

  // ---- explain
  if (/\bwhy\b|explain|what('s| is) (today|the plan)|today.*(workout|session)\?/.test(t) && !/\b(move|swap|add|change)\b/.test(t)) {
    const d = p[0].days[ti]
    const focus = p[0].focus
    return {
      reply: d.sport
        ? `Today is ${d.title.toLowerCase()}${d.miles ? `, ${d.miles} mi` : d.minutes ? `, ${d.minutes} min` : ''}. This week is about ${focus.split(': ')[1] ?? focus}. ${d.intensity === 'easy' ? 'Keeping it easy builds your aerobic base without piling on fatigue, so you can show up again tomorrow.' : d.intensity === 'long' ? 'The long session builds endurance, which matters most for longer races.' : d.intensity === 'hard' ? 'One quality session a week sharpens speed. Everything around it stays easy.' : 'Running straight off the bike teaches your legs the feeling of race day.'}`
        : `Today is a rest day. Rest is when your body adapts to the training, so it’s part of the plan, not a break from it.`,
    }
  }

  // ---- units
  if (/\b(kilometers|kilometres|km)\b/.test(t) && /\b(use|switch|change|show|in)\b/.test(t)) {
    return { reply: 'Done. I’ll show distances in kilometers from now on.', profilePatch: { units: 'km' }, changes: ['Units set to kilometers'] }
  }
  if (/\b(miles|mi)\b/.test(t) && /\b(use|switch|change|show|in)\b/.test(t)) {
    return { reply: 'Done. Back to miles.', profilePatch: { units: 'mi' }, changes: ['Units set to miles'] }
  }

  // ---- sick / injured
  if (/\b(sick|ill|flu|cold|covid|injur|hurt|pain|tweak|strain|sprain)/.test(t)) {
    const n = /\b(knee|ankle|calf|shin|foot|achilles|hamstring|hip|leg)\b/.test(t) ? 'legs' : null
    let k = 0
    for (const d of upcoming) {
      if (k >= 3) break
      if (!d.sport) continue
      if (n && (d.sport === 'swim' || d.sport === 'strength')) continue
      if (n) setDay(d, { ...makeSession('swim', { load: 0.8 }), title: 'Easy swim instead', detail: 'Low impact while your legs settle. Stop if anything hurts' })
      else setDay(d, makeSession(null, { load: 1 }))
      changes.push(n ? `${d.day}: swapped to an easy swim` : `${d.day}: rest`)
      k++
    }
    return {
      reply: n
        ? `Sorry to hear it. I’ve swapped your next few impact sessions for easy swims so your ${n} get a break. If it still hurts in a few days, check in with a physio before you run again.`
        : `Rest up. I’ve cleared your next ${k} sessions. When you feel better, tell me and we’ll ease back in with something short and easy.`,
      plan: p, changes,
    }
  }

  // ---- travel / busy
  if (/\b(travel|traveling|travelling|trip|away|hotel|busy|work trip|vacation|no time)\b/.test(t)) {
    const ds = daysIn(t)
    let range: number[]
    if (ds.length >= 2) {
      range = []
      for (let i = ds[0]; i <= ds[1]; i++) range.push(i)
    } else if (ds.length === 1) range = [ds[0]]
    else range = upcoming.map((d) => DAYS.indexOf(d.day))
    for (const i of range) {
      const d = week.days[i]
      if (!d.sport) continue
      const s: Sport = d.sport === 'swim' || d.sport === 'bike' || d.sport === 'tri' ? (i % 2 ? 'strength' : 'run') : d.sport
      setDay(d, s === 'run' ? { ...makeSession('run', { load: 0.7 }), title: 'Short hotel-friendly run', detail: '30 min easy, out and back from wherever you are' } : { ...makeSession('strength', { load: 1 }), title: 'Hotel room strength', detail: '25 min: squats, lunges, push-ups, planks. No equipment' })
      changes.push(`${d.day}: ${d.title.toLowerCase()}`)
    }
    return {
      reply: changes.length
        ? `Got it. I’ve made those days travel-friendly: short runs and no-equipment strength, nothing that needs a pool or a bike. You’ll pick the full plan back up when you’re home.`
        : `You don’t have training on those days, so nothing needs to change. Safe travels!`,
      plan: p, changes,
    }
  }

  // ---- move X to Y
  if (/\b(move|shift|push|switch|swap)\b/.test(t) && daysIn(t).length > 0 && !/\bwith\b/.test(t)) {
    const ds = daysIn(t)
    const sport = sportIn(t)
    const isLong = /\blong\b/.test(t)
    let from = ds.length >= 2 ? ds[0] : -1
    const to = ds[ds.length - 1]
    if (from < 0) {
      from = week.days.findIndex((d, i) => i !== to && d.sport && (isLong ? d.intensity === 'long' : true) && (sport ? d.sport === sport : true))
    }
    if (from < 0 || from === to) return { reply: 'I couldn’t tell which workout to move. Try something like “move Saturday’s ride to Sunday”.' }
    const a = week.days[from]
    const b = week.days[to]
    const aData = { ...a }
    const bData = { ...b }
    setDay(a, bData)
    setDay(b, aData)
    changes.push(`${b.day}: ${b.title}`, `${a.day}: ${a.title}`)
    return { reply: `Done. ${aData.title} is now on ${DAY_NAMES[to][0].toUpperCase() + DAY_NAMES[to].slice(1)}${bData.sport ? `, and ${bData.title.toLowerCase()} moved to ${a.day}` : ''}.`, plan: p, changes }
  }

  // ---- swap sport A with sport B
  if (/\b(swap|replace|instead|change)\b/.test(t) && sportsIn(t).length >= 2) {
    const [a, b] = sportsIn(t)
    const ds = daysIn(t)
    const targets = ds.length ? ds.map((i) => week.days[i]) : upcoming.filter((d) => d.sport === a).slice(0, 1)
    for (const d of targets) {
      if (d.sport !== a && ds.length === 0) continue
      setDay(d, makeSession(b, { load: 1, long: d.intensity === 'long', groups: profile.joinedGroups }))
      changes.push(label(d))
    }
    return changes.length ? { reply: `Swapped. ${changes.join(', ')}.`, plan: p, changes } : { reply: `I didn’t find a ${a} session to swap this week.` }
  }

  // ---- add a session
  if (/\b(add|extra|another|squeeze|fit in)\b/.test(t)) {
    const sport = sportIn(t) ?? 'run'
    const ds = daysIn(t)
    let idx = ds.length ? ds[0] : week.days.findIndex((d, i) => !d.sport && (weekIdx > 0 || i > ti))
    if (idx < 0) return { reply: 'Your week is already full. Want me to swap something instead?' }
    const d = week.days[idx]
    const had = d.sport ? d.title : null
    setDay(d, makeSession(sport, { load: 0.9, groups: profile.joinedGroups }))
    changes.push(label(d))
    return { reply: `Added ${d.title.toLowerCase()} on ${d.day}${had ? ` in place of ${had.toLowerCase()}` : ''}. I kept it easy so it doesn’t cost you the next day.`, plan: p, changes }
  }

  // ---- rest / day off
  if (/\b(rest|day off|skip|off day)\b/.test(t)) {
    const ds = daysIn(t)
    const idx = ds.length ? ds[0] : ti
    const d = week.days[idx]
    if (!d.sport) return { reply: `${d.day} is already a rest day. Enjoy it!` }
    const was = d.title
    setDay(d, makeSession(null, { load: 1 }))
    changes.push(`${d.day}: rest`)
    return { reply: `${d.day} is now a rest day. I dropped the ${was.toLowerCase()}; one missed session won’t change your fitness.`, plan: p, changes }
  }

  // ---- easier
  if (/\b(easier|tired|sore|exhausted|fatigued|lighter|less|cut back|dial (it )?back|too much|overwhelmed|stressed|recover)\b/.test(t)) {
    for (const d of upcoming) {
      if (!d.sport) continue
      if (d.intensity === 'hard') {
        setDay(d, makeSession(d.sport, { load: 0.8, groups: profile.joinedGroups }))
        changes.push(`${d.day}: ${d.title.toLowerCase()} instead of the hard session`)
      } else {
        scaleDay(d, 0.75)
        changes.push(`${d.day}: ${d.title.toLowerCase()} shortened`)
      }
    }
    return { reply: `Good call listening to your body. I’ve cut the rest of ${weekIdx ? 'next' : 'this'} week by about a quarter and turned any hard sessions easy. Sleep and food matter more than miles right now.`, plan: p, changes }
  }

  // ---- harder
  if (/\b(harder|more|push|increase|step it up|challenge|faster|bored|too easy)\b/.test(t)) {
    let added = false
    for (const d of upcoming) {
      if (!d.sport) continue
      if (!added && d.intensity === 'easy' && (d.sport === 'run' || d.sport === 'bike' || d.sport === 'swim')) {
        setDay(d, makeSession(d.sport, { load: 1.1, quality: true, groups: profile.joinedGroups }))
        changes.push(`${d.day}: now ${d.title.toLowerCase()}`)
        added = true
      } else {
        scaleDay(d, 1.1)
        changes.push(`${d.day}: ${d.title.toLowerCase()} +10%`)
      }
    }
    return { reply: `Let’s go. I’ve added about 10% to ${weekIdx ? 'next' : 'this'} week and turned one easy day into a quality session. Keep the rest truly easy so the hard day counts.`, plan: p, changes }
  }

  // ---- days per week
  const dpw = t.match(/\b([2-6])\s*(days|x)\b/)
  if (dpw) {
    const days = +dpw[1]
    const np = buildPlan({ ...profile, days })
    return { reply: `Rebuilt your plan around ${days} training days a week. Your long session stays on the weekend.`, plan: np, profilePatch: { days }, changes: [`${days} days a week`] }
  }

  // ---- train for an event
  const ev = events.find((e) => t.includes(e.name.toLowerCase()) || t.includes(e.name.toLowerCase().split(' ')[0]) && /\b(race|train|sign|event)\b/.test(t))
  if (ev) {
    return { reply: `Love it. ${ev.name} is ${ev.weeksOut} weeks out, so we have time to build properly. I’ve set it as your goal and will count down the weeks on your Today screen.`, profilePatch: { eventId: ev.id }, changes: [`Goal: ${ev.name}`] }
  }

  return { reply: 'I’m not sure how to change that yet. I can make the week easier or harder, move a workout to another day, add or swap a session, plan around travel, injury or sickness, or explain why a workout is in your plan.' }
}
