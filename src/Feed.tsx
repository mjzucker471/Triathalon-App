import { useState } from 'react'
import { Heart, MessageCircle, PenSquare, Send } from 'lucide-react'
import { groups, ME_ID, type Post, type Sport } from './data'
import { useStore } from './store'
import { Avatar, nameOf, Sheet, SportChip, sportMeta, timeAgo } from './ui'

type Filter = 'friends' | 'clubs' | 'city'

export default function Feed({ embedded = false }: { embedded?: boolean }) {
  const { state } = useStore()
  const [filter, setFilter] = useState<Filter>('friends')
  const [composing, setComposing] = useState(false)
  const posts = state.posts.filter((p) => p.from === ME_ID || filter === 'city' || (filter === 'friends' ? p.audience === 'friends' || p.audience === 'clubs' : !!p.groupId))

  const body = (
    <>
      <div className={embedded ? 'chips' : 'segmented'}>
        {([['friends', 'Friends'], ['clubs', 'My clubs'], ['city', 'All NYC']] as [Filter, string][]).map(([id, l]) => (
          <button key={id} className={`${embedded ? 'chip' : ''} ${filter === id ? 'on' : ''}`} onClick={() => setFilter(id)}>{l}</button>
        ))}
      </div>

      <button className="composer-teaser" onClick={() => setComposing(true)}>
        <Avatar id={ME_ID} size={36} />
        <span>Share a workout, a win or a question…</span>
      </button>

      <div className="posts">{posts.map((p) => <PostCard key={p.id} p={p} />)}</div>

      <Sheet open={composing} onClose={() => setComposing(false)} title="New post">
        <Composer onDone={() => setComposing(false)} />
      </Sheet>
    </>
  )
  if (embedded) return body
  return (
    <div className="page">
      <header className="page-head">
        <div><p className="eyebrow">Social</p><h1>Feed</h1></div>
        <button className="btn primary small" onClick={() => setComposing(true)}><PenSquare size={16} /> Post</button>
      </header>
      {body}
    </div>
  )
}

function PostCard({ p }: { p: Post }) {
  const { dispatch } = useStore()
  const [showComments, setShowComments] = useState(p.comments.length > 0)
  const [text, setText] = useState('')
  const group = groups.find((g) => g.id === p.groupId)
  const mine = p.kudos.includes(ME_ID)
  const send = () => { if (!text.trim()) return; dispatch({ type: 'comment', postId: p.id, text: text.trim() }); setText(''); setShowComments(true) }
  return (
    <article className="post">
      <header>
        <Avatar id={p.from} size={40} />
        <div className="ph">
          <b>{nameOf(p.from)}</b>
          <small>{timeAgo(p.minutesAgo)}{group ? ` · ${group.name}` : ''}</small>
        </div>
        {p.sport && <SportChip sport={p.sport} />}
      </header>
      <p className="post-text">{p.text}</p>
      {p.stats && p.stats.length > 0 && (
        <div className="post-stats" style={{ borderColor: p.sport ? sportMeta[p.sport].color : 'var(--line)' }}>
          {p.stats.map((s) => <div key={s.label}><small>{s.label}</small><b>{s.value}</b></div>)}
        </div>
      )}
      <div className="post-actions">
        <button className={mine ? 'on' : ''} onClick={() => dispatch({ type: 'kudos', postId: p.id })}><Heart size={18} fill={mine ? 'currentColor' : 'none'} /> {p.kudos.length}</button>
        <button onClick={() => setShowComments((x) => !x)}><MessageCircle size={18} /> {p.comments.length}</button>
      </div>
      {showComments && (
        <div className="comments">
          {p.comments.map((c) => (
            <div key={c.id} className="comment"><Avatar id={c.from} size={24} /><p><b>{nameOf(c.from)}</b> {c.text}</p></div>
          ))}
          <div className="composer-row">
            <input className="field small" placeholder={p.from === ME_ID ? 'Add a comment' : `Cheer on ${nameOf(p.from).split(' ')[0]}`} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
            <button className="icon-btn primary" disabled={!text.trim()} onClick={send} aria-label="Send comment"><Send size={16} /></button>
          </div>
        </div>
      )}
    </article>
  )
}

function Composer({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useStore()
  const [sport, setSport] = useState<Sport | null>(state.workoutsDone > 0 ? 'run' : null)
  const [text, setText] = useState('')
  const [dist, setDist] = useState('')
  const [time, setTime] = useState('')
  const [groupId, setGroupId] = useState<string>('')
  const unit = state.profile.units
  const submit = () => {
    const stats = [
      ...(dist ? [{ label: 'Distance', value: `${dist} ${sport === 'swim' ? (unit === 'mi' ? 'yd' : 'm') : unit}` }] : []),
      ...(time ? [{ label: 'Time', value: time }] : []),
    ]
    dispatch({
      type: 'post',
      post: { id: crypto.randomUUID(), from: ME_ID, minutesAgo: 0, text: text.trim(), sport: sport ?? undefined, stats, groupId: groupId || undefined, kudos: [], comments: [], audience: groupId ? 'clubs' : 'friends' },
    })
    onDone()
  }
  return (
    <div className="composer">
      <label className="label">What did you do?</label>
      <div className="chips">
        {(['swim', 'bike', 'run', 'tri', 'strength'] as Sport[]).map((s) => (
          <button key={s} className={`chip ${sport === s ? 'on' : ''}`} onClick={() => setSport(sport === s ? null : s)}>{sportMeta[s].label}</button>
        ))}
      </div>
      {sport && (
        <div className="row gap8">
          <input className="field" inputMode="decimal" placeholder={`Distance (${sport === 'swim' ? (unit === 'mi' ? 'yd' : 'm') : unit})`} value={dist} onChange={(e) => setDist(e.target.value)} />
          <input className="field" placeholder="Time (e.g. 45:10)" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      )}
      <textarea className="field" rows={4} placeholder="How did it go?" value={text} onChange={(e) => setText(e.target.value)} />
      <label className="label">Share with</label>
      <select className="field" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
        <option value="">Friends</option>
        {groups.filter((g) => state.profile.joinedGroups.includes(g.id)).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      <button className="btn primary big full" disabled={!text.trim()} onClick={submit}>Post</button>
    </div>
  )
}
