import { useState } from 'react'
import { Check, Users } from 'lucide-react'
import { fmtDist, useStore } from './store'
import { todayIndex, weekLoad } from './plan'
import { SportChip, sportMeta } from './ui'

export default function Schedule() {
  const { state } = useStore()
  const [w, setW] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const week = state.plan[w]
  if (!week) return null
  const load = weekLoad(week)
  const ti = todayIndex()
  const units = state.profile.units
  return (
    <div className="schedule">
      <div className="segmented small">
        {state.plan.map((wk, i) => <button key={wk.label} className={w === i ? 'on' : ''} onClick={() => setW(i)}>{wk.label}</button>)}
      </div>
      <div className="sched-summary">
        <p>{week.focus}</p>
        <div className="stat-row">
          <div><b>{load.sessions}</b><small>sessions</small></div>
          <div><b>{units === 'mi' ? load.mi : (load.mi * 1.609).toFixed(0)}</b><small>{units}</small></div>
          <div><b>{load.min}</b><small>other min</small></div>
        </div>
      </div>
      <ul className="sched-days">
        {week.days.map((d, i) => {
          const isToday = w === 0 && i === ti
          const expanded = open === d.id
          return (
            <li key={d.id} className={`${isToday ? 'today' : ''} ${d.done ? 'done' : ''}`} onClick={() => setOpen(expanded ? null : d.id)}>
              <div className="sd-row">
                <span className="sd-date"><b>{d.day}</b><small>{new Date(d.date + 'T12:00').getDate()}</small></span>
                <i style={{ background: d.sport ? sportMeta[d.sport].color : 'var(--line)' }} />
                <span className="sd-main">
                  <b>{d.title}{d.done && <Check size={14} className="ok-ic" />}</b>
                  <small>
                    {d.miles ? fmtDist(d.miles, units) : d.minutes ? `${d.minutes} min` : 'Recovery'}
                    {d.intensity && d.sport ? ` · ${d.intensity}` : ''}
                    {isToday ? ' · today' : ''}
                  </small>
                </span>
                {d.sport && <SportChip sport={d.sport} />}
              </div>
              {expanded && (
                <div className="sd-detail">
                  {d.detail && <p>{d.detail}</p>}
                  {d.withGroup && <p className="tg"><Users size={12} /> Train with {d.withGroup}</p>}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="fine">Ask Coach to move, swap or change anything in this plan.</p>
    </div>
  )
}
