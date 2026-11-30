import type { ReactNode } from 'react'
import { Bike, Dumbbell, Footprints, Waves, Zap, X } from 'lucide-react'
import { members, ME_ID, type Sport } from './data'
import { useStore } from './store'

export const sportMeta: Record<Sport, { label: string; color: string; Icon: typeof Bike }> = {
  swim: { label: 'Swim', color: 'var(--swim)', Icon: Waves },
  bike: { label: 'Ride', color: 'var(--bike)', Icon: Bike },
  run: { label: 'Run', color: 'var(--run)', Icon: Footprints },
  tri: { label: 'Tri', color: 'var(--accent)', Icon: Zap },
  strength: { label: 'Strength', color: 'var(--strength)', Icon: Dumbbell },
}

export function SportChip({ sport }: { sport: Sport }) {
  const m = sportMeta[sport]
  return (
    <span className="sport-chip" style={{ color: m.color, borderColor: m.color }}>
      <m.Icon size={12} strokeWidth={2.5} /> {m.label}
    </span>
  )
}

export function Avatar({ id, size = 32 }: { id: string; size?: number }) {
  const { state } = useStore()
  if (id === ME_ID) {
    const initials = (state.profile.name || 'You').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    return <span className="avatar" style={{ width: size, height: size, background: 'var(--ink)', fontSize: size * 0.38 }}>{initials}</span>
  }
  const m = members[id]
  return <span className="avatar" style={{ width: size, height: size, background: m.color, fontSize: size * 0.38 }}>{m.initials}</span>
}

export function AvatarStack({ ids, size = 24, max = 4 }: { ids: string[]; size?: number; max?: number }) {
  return (
    <span className="avatar-stack">
      {ids.slice(0, max).map((id) => <Avatar key={id} id={id} size={size} />)}
      {ids.length > max && <span className="avatar more" style={{ width: size, height: size, fontSize: size * 0.36 }}>+{ids.length - max}</span>}
    </span>
  )
}

export function nameOf(id: string) {
  return id === ME_ID ? 'You' : members[id].name
}
export function firstName(id: string) {
  return id === ME_ID ? 'You' : members[id].name.split(' ')[0]
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="sheet-head">
          <div className="sheet-grip" />
          {title && <h3>{title}</h3>}
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}

export function LiveDot() {
  return <span className="live-dot" aria-hidden />
}

export function timeAgo(min: number) {
  if (min < 1) return 'now'
  if (min < 60) return `${min}m`
  if (min < 1440) return `${Math.round(min / 60)}h`
  return `${Math.round(min / 1440)}d`
}
