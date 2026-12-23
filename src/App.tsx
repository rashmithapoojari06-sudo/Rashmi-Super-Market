import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BarChart3, Bell, ChevronRight, CircleUserRound, ClipboardList, LayoutDashboard, Menu, Minus, Package, Plus, Search, ShoppingCart, Truck, Users, Warehouse, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { categories, getCategoryImage, products, suppliers, team, type Product } from './data'

const rupees = (value: number) => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(value)

function useCart() {
  const [cart, setCart] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem('rsm-cart') || '{}') } catch { return {} }
  })
  useEffect(() => localStorage.setItem('rsm-cart', JSON.stringify(cart)), [cart])
  const add = (id: string) => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }))
  const remove = (id: string) => setCart(c => ({ ...c, [id]: Math.max(0, (c[id] || 0) - 1) }))
  const clear = () => setCart({})
  return { cart, add, remove, clear }
}

function Logo() {
  return <Link className="brand brand-logo" to="/" aria-label="Rashmi Super Market home"><img src="/rashmi-logo.png" alt="Rashmi Super Market"/></Link>
}

function Header({ cartCount }: { cartCount: number }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  return <header className="store-header">
    <div className="header-inner">
      <Logo />
      <button className="icon-button menu-button" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
      <nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
        <Link to="/shop" onClick={() => setOpen(false)}>Shop</Link>
        <Link to="/shop?offers=true" onClick={() => setOpen(false)}>Offers</Link>
        <Link to="/about" onClick={() => setOpen(false)}>About</Link>
        <Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
      </nav>
      <div className="header-actions">
        {location.pathname !== '/' && <button className="back-button" onClick={() => navigate(-1)} aria-label="Go back" title="Go back"><ArrowLeft size={19}/><span>Back</span></button>}
        <Link className="search-link" to="/shop" aria-label="Search products"><Search size={20}/><span>Search</span></Link>
        <Link className="cart-link" to="/cart" aria-label={`Cart with ${cartCount} items`}><ShoppingCart size={21}/><span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}</Link>
      </div>
    </div>
  </header>
}

function ScrollProgress() {
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? window.scrollY / max : 0
      document.documentElement.style.setProperty('--scroll-progress', `${progress * 100}%`)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return <div className="scroll-progress" aria-hidden="true"/>
}

function CustomCursor() {
  useEffect(() => {
    const cursor = document.querySelector<HTMLElement>('.cursor-dot')
    const ring = document.querySelector<HTMLElement>('.cursor-ring')
    if (!cursor || !ring) return
    let x = -100, y = -100, rx = -100, ry = -100
    let frame = 0
    const move = (event: MouseEvent) => {
      x = event.clientX; y = event.clientY
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`
      document.documentElement.classList.add('cursor-active')
    }
    const animate = () => {
      rx += (x - rx) * .16
      ry += (y - ry) * .16
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`
      frame = requestAnimationFrame(animate)
    }
    const hover = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      ring.classList.toggle('cursor-hover', Boolean(target.closest('a, button, input, textarea, select, .product-card, .category-card')))
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseover', hover)
    frame = requestAnimationFrame(animate)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', hover)
      cancelAnimationFrame(frame)
    }
  }, [])
  return <><span className="cursor-dot"/><span className="cursor-ring"/></>
}

function AppearanceDock({ theme, accent, setTheme, setAccent }: {
  theme:'light'|'dark'
  accent:'mint'|'amber'|'berry'
  setTheme:(theme:'light'|'dark')=>void
  setAccent:(accent:'mint'|'amber'|'berry')=>void
}) {
  return <aside className="appearance-dock" aria-label="Appearance settings">
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
      <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
    </button>
    <div className="palette-picker">
      {(['mint','amber','berry'] as const).map(color => <button key={color} className={`palette-dot ${color} ${accent === color ? 'active' : ''}`} onClick={() => setAccent(color)} aria-label={`${color} theme`}/>)}
    </div>
  </aside>
}

function Footer() {
  return <footer className="footer">
    <div className="container footer-grid">
      <div><Logo/><p>Everyday essentials, fairly priced and delivered across Karnataka.</p></div>
      <div><h3>Visit</h3><p>Market Road, Mangaluru<br/>Mon–Sat: 8:30 AM–9:30 PM</p></div>
      <div><h3>Connect</h3><div className="socials"><a href="#" aria-label="Instagram">IG</a><a href="#" aria-label="Facebook">f</a></div><Link className="footer-credit-link" to="/credits">Photo credits</Link></div>
    </div>
  </footer>
}

function ProductCard({ product, cart, add, remove }: { product: Product; cart: Record<string, number>; add:(id:string)=>void; remove:(id:string)=>void }) {
  const qty = cart[product.id] || 0
  return <article className="product-card">
    <Link className="product-image" to={`/product/${product.id}`}><img src={product.image} alt={product.name} loading="lazy"/></Link>
    {product.stock <= product.reorderLevel && <span className="stock-ribbon">Low stock</span>}
    <div className="product-body">
      <p className="category-label">{product.category}</p>
      <Link className="product-name" to={`/product/${product.id}`}>{product.name}</Link>
      <p className="unit">{product.unit}</p>
      <div className="product-bottom">
        <strong>{rupees(product.price)}</strong>
        {qty === 0 ? <button className="add-button" onClick={() => add(product.id)}><Plus size={16}/> Add</button> :
          <div className="stepper"><button onClick={() => remove(product.id)} aria-label={`Remove one ${product.name}`}><Minus size={15}/></button><span>{qty}</span><button onClick={() => add(product.id)} aria-label={`Add one ${product.name}`}><Plus size={15}/></button></div>}
      </div>
    </div>
  </article>
}

function RouteLine({ active = 4 }: { active?: number }) {
  const stops = ['Supplier','Warehouse','Shelf','Billing','Doorstep']
  return <div className="route-line" aria-label="Supply route">
    {stops.map((stop, i) => <div className={`route-stop ${i < active ? 'done' : i === active ? 'current' : 'future'}`} key={stop}>
      <span className="route-dot">{i < active ? '✓' : i + 1}</span><strong>{stop}</strong>
      {i < stops.length - 1 && <span className="route-segment"/>}
    </div>)}
  </div>
}

function Home(props: CartProps) {
  const offers = products.slice(0,8)
  return <>
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy reveal">
          <p className="eyebrow">Karnataka's neighbourhood grocer</p>
          <h1>Daily groceries, from source to your doorstep</h1>
          <p className="hero-text">100 everyday essentials at fair prices, delivered to your home in Karnataka.</p>
          <div className="hero-actions"><Link className="button primary" to="/shop">Shop groceries</Link><a className="button secondary" href="#route">See how it reaches you</a></div>
          <div className="trust-row"><span><b>100+</b> essentials</span><span><b>Home</b> delivery</span><span><b>Fair</b> prices</span></div>
        </div>
        <div className="hero-image reveal"><img src="/homepage.png" alt="Fresh vegetables and fruits in the store"/><div className="hero-badge"><strong>Fresh today</strong><span>Vegetables & fruits</span></div></div>
      </div>
    </section>
    <section className="route-section reveal" id="route"><div className="container"><div className="section-heading"><p className="eyebrow">From source to doorstep</p><h2>Every order follows a clear route</h2></div><RouteLine/></div></section>
    <section className="section"><div className="container"><div className="section-heading"><p className="eyebrow">Shop by aisle</p><h2>Find what you need</h2></div>
      <div className="category-grid">{categories.map(category => <Link className="category-card reveal" to={`/shop?category=${encodeURIComponent(category)}`} key={category}><img src={getCategoryImage(category)} alt="" loading="lazy"/><span>{category}</span></Link>)}</div>
    </div></section>
    <section className="section offers"><div className="container"><div className="section-heading split reveal"><div><p className="eyebrow">This week</p><h2>Fresh offers</h2></div><Link className="text-link" to="/shop?offers=true">View all <ChevronRight size={17}/></Link></div><div className="product-grid">{offers.map(p => <div className="reveal" key={p.id}><ProductCard product={p} {...props}/></div>)}</div></div></section>
  </>
}

type CartProps = { cart: Record<string, number>; add:(id:string)=>void; remove:(id:string)=>void }

function Shop(props: CartProps) {
  const params = new URLSearchParams(window.location.search)
  const [query,setQuery] = useState('')
  const [category,setCategory] = useState(params.get('category') || 'All')
  const [sort,setSort] = useState('featured')
  const filtered = useMemo(() => {
    let list = products.filter(p => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase()))
    if (sort === 'low') list = [...list].sort((a,b) => a.price-b.price)
    if (sort === 'high') list = [...list].sort((a,b) => b.price-a.price)
    return list
  }, [query,category,sort])
  return <main className="page"><div className="container">
    <div className="page-heading"><div><p className="eyebrow">All essentials</p><h1>Shop groceries</h1></div><span className="sample-label">Sample catalogue</span></div>
    <div className="shop-toolbar"><label className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search 100 products" aria-label="Search products"/></label><select value={category} onChange={e=>setCategory(e.target.value)} aria-label="Filter category"><option>All</option>{categories.map(c=><option key={c}>{c}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
    <p className="result-count">{filtered.length} products</p>
    {filtered.length ? <div className="product-grid shop-grid">{filtered.map(p=><ProductCard key={p.id} product={p} {...props}/>)}</div> : <div className="empty-state"><Search/><h2>No groceries found</h2><p>Try another name or category.</p></div>}
  </div></main>
}

function ProductPage(props: CartProps) {
  const { id } = useParams()
  const product = products.find(p => p.id === id) || products[0]
  const qty = props.cart[product.id] || 0
  return <main className="page"><div className="container product-detail">
    <div className="detail-image"><img src={product.image} alt={product.name}/></div>
    <div className="detail-copy"><p className="eyebrow">{product.category}</p><h1>{product.name}</h1><p className="detail-unit">{product.unit}</p><strong className="detail-price">{rupees(product.price)}</strong><p className={product.stock <= 5 ? 'stock low' : 'stock'}>{product.stock <= 5 ? 'Low stock' : 'In stock'} · {product.stock} units available</p>
      {qty === 0 ? <button className="button primary" onClick={()=>props.add(product.id)}><Plus size={18}/> Add to cart</button> : <div className="detail-stepper"><button onClick={()=>props.remove(product.id)}><Minus/></button><span>{qty}</span><button onClick={()=>props.add(product.id)}><Plus/></button></div>}
      <div className="detail-notes"><p><b>Freshness checked</b><br/>Packed and quality checked by our store team.</p><p><b>Delivery</b><br/>Usually within 24–48 hours in Karnataka.</p></div>
        <p className="image-credit">
          {product.imageCredit.sourceUrl ? <>Photo by <a href={product.imageCredit.sourceUrl} target="_blank" rel="noreferrer">{product.imageCredit.creator}</a></> : product.imageCredit.creator}
          {product.imageCredit.license && <> · {product.imageCredit.licenseUrl ? <a href={product.imageCredit.licenseUrl} target="_blank" rel="noreferrer">{product.imageCredit.license}</a> : product.imageCredit.license}</>}
        </p>
    </div>
  </div></main>
}

function CartPage({ cart, add, remove, clear }: CartProps & { clear:()=>void }) {
  const navigate = useNavigate()
  const [address,setAddress] = useState('')
  const [slot,setSlot] = useState('Today, 6–8 PM')
  const items = products.filter(p => cart[p.id] > 0)
  const total = items.reduce((sum,p) => sum + p.price * cart[p.id], 0)
  const placeOrder = () => { clear(); navigate('/track/RSM-1048') }
  if (!items.length) return <main className="page"><div className="container"><div className="empty-state cart-empty"><ShoppingCart/><h1>Your cart is empty</h1><p>Browse groceries and add your daily essentials.</p><Link className="button primary" to="/shop">Browse groceries</Link></div></div></main>
  return <main className="page"><div className="container"><div className="page-heading"><div><p className="eyebrow">Checkout</p><h1>Your cart</h1></div></div><div className="checkout-grid">
    <div>
      <div className="cart-list">{items.map(p=><div className="cart-item" key={p.id}><img src={p.image} alt={p.name}/><div><b>{p.name}</b><span>{p.unit}</span></div><div className="stepper"><button onClick={()=>remove(p.id)}><Minus size={15}/></button><span>{cart[p.id]}</span><button onClick={()=>add(p.id)}><Plus size={15}/></button></div><strong>{rupees(p.price * cart[p.id])}</strong></div>)}</div>
      <section className="checkout-card"><h2>Delivery details</h2><label>Address<textarea value={address} onChange={e=>setAddress(e.target.value)} placeholder="House number, street and area"/></label><label>Delivery slot<select value={slot} onChange={e=>setSlot(e.target.value)}><option>Today, 6–8 PM</option><option>Tomorrow, 9–11 AM</option><option>Tomorrow, 4–6 PM</option></select></label></section>
    </div>
    <aside className="order-summary"><h2>Order summary</h2><div><span>Items</span><b>{rupees(total)}</b></div><div><span>Delivery</span><b>{total >= 499 ? 'Free' : rupees(40)}</b></div><hr/><div className="summary-total"><span>Total</span><strong>{rupees(total + (total >= 499 ? 0 : 40))}</strong></div><button className="button primary full" onClick={placeOrder} disabled={!address.trim()}>Place sample order</button><p className="fine-print">Demo checkout · No real payment</p></aside>
  </div></div></main>
}

function TrackPage() {
  const { orderId } = useParams()
  return <main className="page"><div className="container track-page"><p className="eyebrow">Order {orderId}</p><h1>Out for delivery</h1><p>Expected today, 6–8 PM</p><div className="track-card"><RouteLine active={3}/><div className="track-events"><p><b>3:42 PM</b><span>Order left the Rashmi warehouse</span></p><p><b>2:18 PM</b><span>Packing completed</span></p><p><b>1:55 PM</b><span>Order placed</span></p></div></div></div></main>
}

function About() {
  return <main className="page"><div className="container"><div className="about-hero"><div><p className="eyebrow">Our story</p><h1>A better daily grocery store for Karnataka</h1><p>Rashmi Super Market was created to make honest prices and dependable supply simple for every household.</p></div><img src="/homepage.png" alt="Rashmi Super Market grocery store interior"/></div><section className="vision-grid"><article><span>01</span><h2>Our promise</h2><p>Clear prices, careful handling and essentials available when families need them.</p></article><article><span>02</span><h2>Our team</h2><p>Twenty trained people keep the store, warehouse and deliveries moving smoothly.</p></article><article><span>03</span><h2>Our next chapters</h2><p>We plan to expand to Bengaluru, Mysuru, Goa and Pune.</p></article></section></div></main>
}

function Contact() {
  const [sent,setSent] = useState(false)
  return <main className="page"><div className="container"><div className="page-heading"><div><p className="eyebrow">Contact</p><h1>Talk to our store team</h1></div></div><div className="contact-grid"><section><h2>Visit or call</h2><p><b>Address</b><br/>Market Road, Mangaluru</p><p><b>Phone</b><br/>+91 8660994358</p><p><b>Hours</b><br/>Monday–Saturday, 8:30 AM–9:30 PM</p><a className="button secondary" href="https://wa.me/918660994358">WhatsApp us</a></section><form className="contact-form" onSubmit={e=>{e.preventDefault();setSent(true)}}><label>Name<input required/></label><label>Email or phone<input required/></label><label>Message<textarea required/></label><button className="button primary" type="submit">Send message</button>{sent && <p className="success" role="status">Thank you. Our team will contact you soon.</p>}</form></div></div></main>
}

function PhotoCredits() {
  return <main className="page"><div className="container"><div className="page-heading"><div><p className="eyebrow">Image sources</p><h1>Photo credits</h1></div></div><p className="credits-intro">Product photos are sourced from Wikimedia Commons or provided by the store. Source and license details are shown where available.</p><div className="credits-list">{products.map(product=><article className="credit-row" key={product.id}><img src={product.image} alt=""/><div><strong>{product.name}</strong><span>{product.imageCredit.sourceUrl ? `Photo by ${product.imageCredit.creator}` : product.imageCredit.creator}</span>{product.imageCredit.license && <small>{product.imageCredit.licenseUrl ? <a href={product.imageCredit.licenseUrl} target="_blank" rel="noreferrer">{product.imageCredit.license}</a> : product.imageCredit.license}</small>}</div>{product.imageCredit.sourceUrl && <a href={product.imageCredit.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>}</article>)}</div></div></main>
}

const adminNav: [string, string, LucideIcon][] = [
  ['','Dashboard',LayoutDashboard],['inventory','Inventory',Package],['purchases','Purchases',ClipboardList],['warehouse','Warehouse',Warehouse],
  ['orders','Orders',ShoppingCart],['deliveries','Deliveries',Truck],['reports','Reports',BarChart3],['team','Team',Users],
]

function Admin({ cartCount }: { cartCount:number }) {
  const path = window.location.pathname
  const active = path.split('/')[2] || ''
  return <div className="admin-shell"><aside className="admin-sidebar"><Logo/><nav>{adminNav.map(([slug,label,Icon]) => <Link className={active === slug ? 'active' : ''} to={`/admin${slug ? '/'+slug : ''}`} key={String(slug)}>{<Icon size={18}/>}<span>{label}</span></Link>)}</nav><Link className="store-link" to="/"><ChevronRight size={17}/> View storefront</Link></aside><main className="admin-main"><header className="admin-header"><div><p>Operations console</p><h1>{adminNav.find(n=>n[0]===active)?.[1] || 'Dashboard'}</h1></div><div className="admin-actions"><button aria-label="Notifications"><Bell size={19}/><i/></button><button className="profile"><CircleUserRound size={21}/><span>Arjun Rao</span></button></div></header><Routes><Route index element={<AdminDashboard/>}/><Route path="inventory" element={<AdminInventory/>}/><Route path="purchases" element={<AdminPurchases/>}/><Route path="warehouse" element={<AdminWarehouse/>}/><Route path="orders" element={<AdminOrders/>}/><Route path="deliveries" element={<AdminDeliveries/>}/><Route path="reports" element={<AdminReports/>}/><Route path="team" element={<AdminTeam/>}/></Routes></main></div>
}

function Status({ children, kind='neutral' }: { children:string; kind?:'neutral'|'good'|'warn'|'bad' }) {
  return <span className={`status ${kind}`}>{children}</span>
}

function AdminDashboard() {
  const stats=[['Today’s sales','₹42,680','+8.2%'],['Purchases','₹18,240','6 orders'],['Expenses','₹5,430','This month'],['Deliveries','12','5 pending']]
  return <div className="admin-content"><div className="stat-grid">{stats.map(s=><article className="stat-card" key={s[0]}><p>{s[0]}</p><strong>{s[1]}</strong><span>{s[2]}</span></article>)}</div><div className="admin-grid">
    <section className="admin-panel"><div className="panel-heading"><h2>Low stock</h2><Link to="/admin/inventory">View inventory</Link></div><table><thead><tr><th>Product</th><th>Stock</th><th>Reorder</th></tr></thead><tbody>{products.filter(p=>p.stock<=p.reorderLevel).slice(0,5).map(p=><tr key={p.id}><td>{p.name}</td><td>{p.stock} units</td><td>{p.reorderLevel}</td></tr>)}</tbody></table></section>
    <section className="admin-panel"><div className="panel-heading"><h2>Today’s orders</h2><Link to="/admin/orders">View all</Link></div>{[['RSM-1048','Out for delivery','₹1,240'],['RSM-1047','Packed','₹860'],['RSM-1046','Placed','₹560']].map(o=><div className="order-row" key={o[0]}><div><b>{o[0]}</b><span>{o[2]}</span></div><Status kind={o[1]=='Placed'?'warn':'good'}>{o[1]}</Status></div>)}</section>
  </div></div>
}

function AdminInventory() {
  return <div className="admin-content"><div className="table-tools"><label><Search size={17}/><input placeholder="Search inventory"/></label><button className="button secondary">Add product</button></div><section className="admin-panel table-panel"><table><thead><tr><th>Product</th><th>Category</th><th>Batch</th><th>Stock</th><th>Expiry</th><th>Status</th></tr></thead><tbody>{products.slice(0,16).map((p,i)=><tr key={p.id}><td><b>{p.name}</b></td><td>{p.category}</td><td>BAT-{100+i}</td><td>{p.stock} {p.unit}</td><td>{i===5?'Expired':i<4?'12 Jan 2026':'28 Feb 2027'}</td><td><Status kind={i===5?'bad':p.stock<=p.reorderLevel?'warn':'good'}>{i===5?'Expired':p.stock<=p.reorderLevel?'Low stock':'In stock'}</Status></td></tr>)}</tbody></table></section></div>
}

function AdminPurchases() {
  return <div className="admin-content"><div className="table-tools"><button className="button primary">Create purchase order</button></div><section className="admin-panel table-panel"><table><thead><tr><th>Order</th><th>Supplier</th><th>Items</th><th>Total</th><th>Status</th><th>Ordered</th></tr></thead><tbody>{suppliers.map((s,i)=><tr key={s.id}><td><b>PO-{2026+i}</b></td><td>{s.name}</td><td>{12+i*4}</td><td>{rupees(8400+i*2200)}</td><td><Status kind={i===0?'warn':i===1?'good':'neutral'}>{i===0?'Draft':i===1?'Received':'Ordered'}</Status></td><td>{18+i} Dec</td></tr>)}</tbody></table></section></div>
}

function AdminWarehouse() {
  return <div className="admin-content"><div className="stat-grid"><article className="stat-card"><p>Receipts today</p><strong>3</strong></article><article className="stat-card"><p>Awaiting quality check</p><strong>2</strong></article><article className="stat-card"><p>Added to stock</p><strong>186 units</strong></article></div><section className="admin-panel"><div className="panel-heading"><h2>Receive goods</h2></div><div className="receive-form"><label>Purchase order<select><option>PO-2026</option><option>PO-2027</option></select></label><label>Supplier<input value="Karnataka Farms Co." readOnly/></label><label>Batch code<input placeholder="BAT-1086"/></label><label>Expiry date<input type="date"/></label><button className="button primary">Receive and add stock</button></div></section></div>
}

function AdminOrders() {
  return <div className="admin-content"><section className="admin-panel table-panel"><table><thead><tr><th>Order</th><th>Customer</th><th>Channel</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>{[['RSM-1048','Vishal N.','Online','₹1,240','Out for delivery'],['RSM-1047','Kavya P.','Online','₹860','Packed'],['RSM-1046','Counter 1','POS','₹560','Placed']].map((o,i)=><tr key={o[0]}><td><b>{o[0]}</b></td><td>{o[1]}</td><td>{o[2]}</td><td>{o[3]}</td><td><Status kind={i===0?'good':'neutral'}>{o[4]}</Status></td><td><select aria-label={`Status for ${o[0]}`} defaultValue={o[4]}><option>Placed</option><option>Packed</option><option>Out for delivery</option><option>Delivered</option><option>Cancelled</option></select></td></tr>)}</tbody></table></section></div>
}

function AdminDeliveries() {
  return <div className="admin-content"><div className="delivery-grid"><section className="map-panel"><div className="map-grid"/><span className="map-pin pin-1"/> <span className="map-pin pin-2"/><span className="map-pin pin-3"/><div className="map-label">Karnataka, delivery area</div></section><section className="admin-panel"><div className="panel-heading"><h2>Assignments</h2></div>{[['RSM-1048','Mohan','Out for delivery'],['RSM-1045','Vinod','At store'],['RSM-1044','Mohan','Delivered']].map((d,i)=><div className="order-row" key={d[0]}><div><b>{d[0]}</b><span>{d[1]}</span></div><Status kind={i===0?'good':i===2?'neutral':'warn'}>{d[2]}</Status></div>)}</section></div></div>
}

function AdminReports() {
  return <div className="admin-content"><div className="table-tools"><select><label/><option>This month</option><option>Last month</option></select><button className="button secondary">Export CSV</button></div><div className="stat-grid"><article className="stat-card"><p>Net sales</p><strong>₹4.8L</strong></article><article className="stat-card"><p>Top category</p><strong>Staples</strong></article><article className="stat-card"><p>Orders</p><strong>624</strong></article></div><section className="admin-panel chart-panel"><div className="panel-heading"><h2>Sales overview</h2></div><div className="bar-chart"><div style={{height:'45%'}}/><div style={{height:'62%'}}/><div style={{height:'58%'}}/><div style={{height:'78%'}}/><div style={{height:'70%'}}/><div style={{height:'88%'}}/><div style={{height:'74%'}}/><div style={{height:'96%'}}/></div></section></div>
}

function AdminTeam() {
  return <div className="admin-content"><div className="team-grid">{team.map(([name,role],i)=><article className="team-card" key={name}><div className="avatar">{name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div><div><h3>{name}</h3><p>{role}</p></div><span className="status good">Active</span></article>)}</div></div>
}

export default function App() {
  const { cart, add, remove, clear } = useCart()
  const location = useLocation()
  const [theme, setTheme] = useState<'light'|'dark'>(() => (localStorage.getItem('rsm-theme') as 'light'|'dark') || 'light')
  const [accent, setAccent] = useState<'mint'|'amber'|'berry'>(() => (localStorage.getItem('rsm-accent') as 'mint'|'amber'|'berry') || 'mint')
  const cartCount = Object.values(cart).reduce((a,b)=>a+b,0)
  const cartProps = { cart, add, remove }
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.accent = accent
    localStorage.setItem('rsm-theme', theme)
    localStorage.setItem('rsm-accent', accent)
  }, [theme, accent])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: .12 })
    const timer = window.setTimeout(() => {
      document.querySelectorAll('.reveal').forEach(element => observer.observe(element))
    }, 20)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [location.pathname])
  return <>
    <ScrollProgress/><CustomCursor/><AppearanceDock theme={theme} accent={accent} setTheme={setTheme} setAccent={setAccent}/>
    <Routes>
    <Route path="/admin/*" element={<Admin cartCount={cartCount}/>}/>
    <Route path="*" element={<><Header cartCount={cartCount}/><Routes>
      <Route path="/" element={<Home {...cartProps}/>}/>
      <Route path="/shop" element={<Shop {...cartProps}/>}/>
      <Route path="/product/:id" element={<ProductPage {...cartProps}/>}/>
      <Route path="/cart" element={<CartPage {...cartProps} clear={clear}/>}/>
      <Route path="/track/:orderId" element={<TrackPage/>}/>
      <Route path="/about" element={<About/>}/>
      <Route path="/contact" element={<Contact/>}/>
      <Route path="/credits" element={<PhotoCredits/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes><Footer/></>}/>
    </Routes>
  </>
}
