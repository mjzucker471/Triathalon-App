import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Check, RotateCcw, Sparkles, X } from 'lucide-react'
import { coachReply, coachSuggestions } from './coach'
import { useStore } from './store'
import { DAYS, todayIndex } from './plan'
import { sportMeta } from './ui'

export function CoachButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button className="coach-fab" onClick={onOpen} aria-label="Ask your coach">
      <Sparkles size={18} /> Ask Coach
    </button>
  )
}

export function CoachPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useStore()
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.coach.length, thinking, open])

  if (!open) return null

  const send = (raw: string) => {
    const msg = raw.trim()
    if (!msg || thinking) return
    setText('')
    dispatch({ type: 'coachMsg', msg: { id: crypto.randomUUID(), from: 'me', text: msg } })
    setThinking(true)
    const before = state.plan
    const res = coachReply(msg, state.plan, state.profile)
    setTimeout(() => {
      if (res.plan) dispatch({ type: 'setPlan', plan: res.plan })
      if (res.profilePatch) dispatch({ type: 'updateProfile', patch: res.profilePatch })
      dispatch({ type: 'coachMsg', msg: { id: crypto.randomUUID(), from: 'coach', text: res.reply, changes: res.changes, undo: res.plan ? before : undefined } })
      setThinking(false)
    }, 650)
  }

  const week = state.plan[0]
  const ti = todayIndex()

  return (
    <div className="coach-backdrop" onClick={onClose}>
      <div className="coach-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Coach">
        <header className="coach-head">
          <span className="coach-avatar"><Sparkles size={18} /></span>
          <div><b>Coach</b><small>Adjusts your plan as you talk</small></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close coach"><X size={20} /></button>
        </header>

        {week && (
          <div className="coach-week">
            {week.days.map((d, i) => (
              <div key={d.id} className={`cw-day ${i === ti ? 'today' : ''} ${d.done ? 'done' : ''}`} title={d.title}>
                <span>{DAYS[i][0]}</span>
                <i style={{ background: d.sport ? sportMeta[d.sport].color : 'var(--line)' }} />
              </div>
            ))}
          </div>
        )}

        <div className="coach-msgs">
          {state.coach.length === 0 && (
            <div className="coach-msg coach">
              <p>Hi {state.profile.name || 'there'}! I built your 4-week plan. Tell me how you’re feeling or what changed this week and I’ll adjust it.</p>
            </div>
          )}
          {state.coach.map((m) => (
            <div key={m.id} className={`coach-msg ${m.from}`}>
              <p>{m.text}</p>
              {m.changes && m.changes.length > 0 && (
                <div className="coach-changes">
                  <span className="cc-title"><Check size={13} /> Plan updated</span>
                  <ul>{m.changes.slice(0, 6).map((c, i) => <li key={i}>{c}</li>)}</ul>
                  {m.undo && (m.undone ? <span className="cc-undone">Undone</span> : (
                    <button className="cc-undo" onClick={() => dispatch({ type: 'undoCoach', id: m.id })}><RotateCcw size={13} /> Undo</button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {thinking && <div className="coach-msg coach typing"><span /><span /><span /></div>}
          <div ref={endRef} />
        </div>

        <div className="coach-suggest">
          {coachSuggestions.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
        </div>
        <div className="coach-input">
          <input ref={inputRef} className="field" placeholder="Tell your coach what changed…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send(text)} />
          <button className="icon-btn primary" onClick={() => send(text)} disabled={!text.trim() || thinking} aria-label="Send"><ArrowUp size={18} /></button>
        </div>
      </div>
    </div>
  )
}
