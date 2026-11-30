import { useMemo, useState } from 'react'
import { Bike, Dumbbell, Footprints, MapPin, MessageCircle, Minus, Plus, Search, ShoppingBag, Sparkles, Star, Tag, Waves, Watch, Zap } from 'lucide-react'
import { events, groups, ME_ID } from './data'
import { catColors, clubPerks, products, type Listing, type Product, type ShopCat } from './shopData'
import { useStore } from './store'
import { Avatar, firstName, Sheet } from './ui'

const cats: ('All' | ShopCat)[] = ['All', 'Swim', 'Bike', 'Run', 'Nutrition', 'Recovery', 'Tech']
const catIcon: Record<ShopCat, typeof Bike> = { Swim: Waves, Bike, Run: Footprints, Nutrition: Zap, Recovery: Dumbbell, Tech: Watch }

const money = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`

function Thumb({ cat, big = false }: { cat: ShopCat; big?: boolean }) {
  const Icon = catIcon[cat]
  return (
    <div className={`thumb ${big ? 'big' : ''}`} style={{ ['--c' as string]: catColors[cat] }}>
      <Icon size={big ? 56 : 32} strokeWidth={1.6} />
    </div>
  )
}

export default function Shop() {
  const { state } = useStore()
  const [mode, setMode] = useState<'new' | 'members'>('new')
  const [cat, setCat] = useState<'All' | ShopCat>('All')
  const [q, setQ] = useState('')
  const [product, setProduct] = useState<Product | null>(null)
  const [listing, setListing] = useState<Listing | null>(null)
  const [bagOpen, setBagOpen] = useState(false)
  const [selling, setSelling] = useState(false)
  const { profile } = state
  const bagCount = state.bag.reduce((n, b) => n + b.qty, 0)
  const perk = Math.max(0, ...profile.joinedGroups.map((g) => clubPerks[g] ?? 0))
  const perkClub = groups.find((g) => clubPerks[g.id] === perk && profile.joinedGroups.includes(g.id))
  const event = events.find((e) => e.id === profile.eventId)

  const match = (text: string) => text.toLowerCase().includes(q.toLowerCase().trim())
  const shown = products.filter((p) => (cat === 'All' || p.cat === cat) && (!q || match(p.name + p.brand + p.cat)))
  const shownListings = state.listings.filter((l) => (cat === 'All' || l.cat === cat) && (!q || match(l.title + l.cat)))
  const picks = useMemo(() => products.filter((p) => p.forFocus?.some((f) => profile.focus.includes(f))).slice(0, 5), [profile.focus])

  return (
    <div className="page">
      <header className="page-head">
        <div><p className="eyebrow">Marketplace</p><h1>Shop</h1></div>
        <button className="icon-btn bag-btn" onClick={() => setBagOpen(true)} aria-label={`Bag, ${bagCount} items`}>
          <ShoppingBag size={22} />{bagCount > 0 && <span className="bag-count">{bagCount}</span>}
        </button>
      </header>

      <div className="search">
        <Search size={18} />
        <input placeholder="Search wetsuits, shoes, gels…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="segmented">
        <button className={mode === 'new' ? 'on' : ''} onClick={() => setMode('new')}>New gear</button>
        <button className={mode === 'members' ? 'on' : ''} onClick={() => setMode('members')}>From members</button>
      </div>

      <div className="chips scroll">{cats.map((c) => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>

      {perk > 0 && perkClub && (
        <div className="perk"><Tag size={16} /> <span><b>{perk}% off</b> partner gear as a member of {perkClub.name}</span></div>
      )}

      {mode === 'new' ? (
        <>
          {!q && cat === 'All' && picks.length > 0 && (
            <section>
              <div className="section-head"><h3><Sparkles size={16} color="var(--accent)" /> Picked for your training</h3></div>
              <p className="muted small" style={{ marginTop: 4 }}>{event ? `Gear for ${event.name} and your current plan` : 'Based on the sports you train'}</p>
              <div className="h-scroll">
                {picks.map((p) => (
                  <button key={p.id} className="pick-card" onClick={() => setProduct(p)}>
                    <Thumb cat={p.cat} />
                    <b>{p.name}</b>
                    <small>{money(p.price)}</small>
                  </button>
                ))}
              </div>
            </section>
          )}
          <div className="product-grid">
            {shown.map((p) => (
              <button key={p.id} className="product" onClick={() => setProduct(p)}>
                <Thumb cat={p.cat} />
                {p.tag && <span className="ptag">{p.tag}</span>}
                <small className="muted">{p.brand}</small>
                <b>{p.name}</b>
                <span className="row between"><span className="price">{money(p.price)}</span><span className="rating"><Star size={12} fill="currentColor" /> {p.rating}</span></span>
              </button>
            ))}
            {shown.length === 0 && <p className="muted">Nothing matches that search.</p>}
          </div>
        </>
      ) : (
        <>
          <button className="card sell-cta" onClick={() => setSelling(true)}>
            <Tag size={20} />
            <span><b>Sell your gear</b><small>List it for NYC members. Meet up at a club session to hand it over.</small></span>
            <Plus size={18} />
          </button>
          <div className="list">
            {shownListings.map((l) => (
              <button key={l.id} className="listing" onClick={() => setListing(l)}>
                <Thumb cat={l.cat} />
                <span className="li-main">
                  <b>{l.title}</b>
                  <small>{l.condition} · <MapPin size={11} /> {l.neighborhood}</small>
                  <span className="friends-line"><Avatar id={l.seller} size={20} /> {l.seller === ME_ID ? 'Your listing' : firstName(l.seller)}</span>
                </span>
                <span className="price">{money(l.price)}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <Sheet open={!!product} onClose={() => setProduct(null)} title={product?.name}>
        {product && <ProductDetail p={product} perk={perk} onDone={() => setProduct(null)} />}
      </Sheet>
      <Sheet open={!!listing} onClose={() => setListing(null)} title={listing?.title}>
        {listing && <ListingDetail l={listing} onDone={() => setListing(null)} />}
      </Sheet>
      <Sheet open={bagOpen} onClose={() => setBagOpen(false)} title="Your bag">
        <Bag perk={perk} onDone={() => setBagOpen(false)} />
      </Sheet>
      <Sheet open={selling} onClose={() => setSelling(false)} title="Sell your gear">
        <SellForm onDone={() => { setSelling(false); setMode('members') }} />
      </Sheet>
    </div>
  )
}

function ProductDetail({ p, perk, onDone }: { p: Product; perk: number; onDone: () => void }) {
  const { dispatch } = useStore()
  const [size, setSize] = useState(p.sizes?.[Math.floor(p.sizes.length / 2)])
  return (
    <div className="detail">
      <Thumb cat={p.cat} big />
      <div className="row between"><small className="muted">{p.brand}</small><span className="rating"><Star size={13} fill="currentColor" /> {p.rating} · {p.reviews} reviews</span></div>
      <p className="sub">{p.blurb}</p>
      {p.sizes && (
        <>
          <label className="label">Size</label>
          <div className="chips">{p.sizes.map((s) => <button key={s} className={`chip ${size === s ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div>
        </>
      )}
      <div className="price-row">
        <span className="price big">{money(perk ? p.price * (1 - perk / 100) : p.price)}</span>
        {perk > 0 && <s className="muted">{money(p.price)}</s>}
        {perk > 0 && <span className="pill ok small">Club {perk}% off</span>}
      </div>
      <button className="btn primary big" onClick={() => { dispatch({ type: 'addToBag', item: { kind: 'product', id: p.id, size } }); onDone() }}>
        <ShoppingBag size={18} /> Add to bag
      </button>
    </div>
  )
}

function ListingDetail({ l, onDone }: { l: Listing; onDone: () => void }) {
  const { dispatch } = useStore()
  const mine = l.seller === ME_ID
  return (
    <div className="detail">
      <Thumb cat={l.cat} big />
      <div className="row between">
        <span className="friends-line"><Avatar id={l.seller} size={28} /> {mine ? 'You' : firstName(l.seller)} · {l.neighborhood}</span>
        <span className="tag">{l.condition}</span>
      </div>
      <p className="sub">{l.note}</p>
      <span className="price big">{money(l.price)}</span>
      {mine ? <p className="muted">This is your listing. Members can message you about it.</p> : (
        <div className="row gap8">
          <button className="btn ghost grow" onClick={() => { dispatch({ type: 'toast', text: `Message sent to ${firstName(l.seller)} (demo)` }); onDone() }}><MessageCircle size={16} /> Message</button>
          <button className="btn primary grow" onClick={() => { dispatch({ type: 'addToBag', item: { kind: 'listing', id: l.id } }); onDone() }}><ShoppingBag size={16} /> Buy</button>
        </div>
      )}
    </div>
  )
}

function Bag({ perk, onDone }: { perk: number; onDone: () => void }) {
  const { state, dispatch } = useStore()
  const rows = state.bag.map((b) => {
    if (b.kind === 'product') {
      const p = products.find((x) => x.id === b.id)!
      return { b, title: p.name, sub: b.size ? `Size ${b.size}` : p.brand, cat: p.cat, unit: perk ? p.price * (1 - perk / 100) : p.price }
    }
    const l = state.listings.find((x) => x.id === b.id)
    return l ? { b, title: l.title, sub: `From ${l.seller === ME_ID ? 'you' : firstName(l.seller)}`, cat: l.cat, unit: l.price } : null
  }).filter(Boolean) as { b: (typeof state.bag)[number]; title: string; sub: string; cat: ShopCat; unit: number }[]
  const subtotal = rows.reduce((n, r) => n + r.unit * r.b.qty, 0)
  const shipping = subtotal === 0 || subtotal >= 75 ? 0 : 7
  if (!rows.length) return <p className="muted center" style={{ padding: '24px 0' }}>Your bag is empty.</p>
  return (
    <div className="detail">
      {rows.map(({ b, title, sub, cat, unit }) => (
        <div key={b.key} className="bag-row">
          <Thumb cat={cat} />
          <span className="li-main"><b>{title}</b><small>{sub}</small></span>
          <span className="qty">
            <button className="icon-btn" onClick={() => dispatch({ type: 'bagQty', key: b.key, delta: -1 })} aria-label="Remove one"><Minus size={14} /></button>
            {b.qty}
            {b.kind === 'product' && <button className="icon-btn" onClick={() => dispatch({ type: 'bagQty', key: b.key, delta: 1 })} aria-label="Add one"><Plus size={14} /></button>}
          </span>
          <span className="price">{money(unit * b.qty)}</span>
        </div>
      ))}
      <div className="totals">
        <div><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
        <div className="grand"><span>Total</span><span>{money(subtotal + shipping)}</span></div>
      </div>
      <button className="btn primary big" onClick={() => { dispatch({ type: 'checkout' }); onDone() }}>Check out</button>
      <p className="fine">Demo checkout. No payment is taken.</p>
    </div>
  )
}

function SellForm({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useStore()
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [c, setC] = useState<ShopCat>('Bike')
  const [cond, setCond] = useState<Listing['condition']>('Good')
  const [note, setNote] = useState('')
  const ok = title.trim() && +price > 0
  return (
    <div className="composer">
      <label className="label">What are you selling?</label>
      <input className="field" placeholder="e.g. Tri bike, 56 cm" value={title} onChange={(e) => setTitle(e.target.value)} />
      <label className="label">Category</label>
      <div className="chips">{(cats.slice(1) as ShopCat[]).map((x) => <button key={x} className={`chip ${c === x ? 'on' : ''}`} onClick={() => setC(x)}>{x}</button>)}</div>
      <label className="label">Condition</label>
      <div className="chips">{(['Like new', 'Good', 'Well loved'] as const).map((x) => <button key={x} className={`chip ${cond === x ? 'on' : ''}`} onClick={() => setCond(x)}>{x}</button>)}</div>
      <label className="label">Price (USD)</label>
      <input className="field" inputMode="decimal" placeholder="0" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))} />
      <textarea className="field" rows={3} placeholder="Anything buyers should know?" value={note} onChange={(e) => setNote(e.target.value)} />
      <button className="btn primary big full" disabled={!ok} onClick={() => {
        dispatch({ type: 'listItem', listing: { id: crypto.randomUUID(), title: title.trim(), cat: c, price: +price, condition: cond, seller: ME_ID, neighborhood: state.profile.neighborhood, note: note.trim() || 'No extra details.' } })
        onDone()
      }}>List it</button>
    </div>
  )
}
