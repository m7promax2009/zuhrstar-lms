import React, { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react'

// ─── MA'LUMOTLAR ──────────────────────────────────────────────────────────────
const MY_COINS = 1250

const BANNERS = [
  {
    id: 1,
    badge: '🔥 CHEKLANGAN',
    title: 'MacBook Giveaway Bileti',
    subtitle: 'Narxi:',
    price: '5,000 Coin',
    icon: '💻',
    gradient: 'linear-gradient(135deg,#1a3aff 0%,#7C5CFF 55%,#c084fc 100%)',
    shadow: '0 10px 36px rgba(124,92,255,.32)',
    btnColor: '#7C5CFF',
  },
  {
    id: 2,
    badge: '⭐ MAXSUS',
    title: 'AirPods Pro Sovg\'asi',
    subtitle: 'Narxi:',
    price: '3,000 Coin',
    icon: '🎧',
    gradient: 'linear-gradient(135deg,#0ea5e9 0%,#348cff 55%,#6366f1 100%)',
    shadow: '0 10px 36px rgba(52,140,255,.32)',
    btnColor: '#348cff',
  },
  {
    id: 3,
    badge: '🎁 YANGI',
    title: 'Premium Kurs Paketi',
    subtitle: 'Narxi:',
    price: '1,500 Coin',
    icon: '🌟',
    gradient: 'linear-gradient(135deg,#f59e0b 0%,#ef4444 55%,#ec4899 100%)',
    shadow: '0 10px 36px rgba(239,68,68,.28)',
    btnColor: '#ef4444',
  },
]

const PRODUCTS = [
  { id: 1,  name: "Daftar",               icon: '📓', price: 150,  stock: 32, rarity: 'Oddiy', cat: 'stationery', lowStock: false },
  { id: 2,  name: "Ruchkalar to'plami",   icon: '✏️', price: 250,  stock: 18, rarity: 'Oddiy', cat: 'stationery', lowStock: false },
  { id: 3,  name: "Ingliz Mock Pack",     icon: '📝', price: 700,  stock: 5,  rarity: 'Kam',   cat: 'courses',    lowStock: true  },
  { id: 4,  name: "Qo'shimcha Dars",      icon: '🎫', price: 900,  stock: 7,  rarity: 'Kam',   cat: 'access',     lowStock: false },
  { id: 5,  name: "AirPods Quti",         icon: '🎧', price: 3000, stock: 2,  rarity: 'Super', cat: 'gadgets',    lowStock: true  },
  { id: 6,  name: "Simsiz Qulaqchin",     icon: '🎵', price: 3500, stock: 1,  rarity: 'Super', cat: 'gadgets',    lowStock: true  },
  { id: 7,  name: "Sirli Quti",           icon: '📦', price: 500,  stock: 99, rarity: 'Oddiy', cat: 'mystery',    lowStock: false },
  { id: 8,  name: "Premium Kurs",         icon: '🌟', price: 1500, stock: 10, rarity: 'Kam',   cat: 'courses',    lowStock: false },
  { id: 9,  name: "Chizg'ich To'plami",   icon: '📐', price: 80,   stock: 45, rarity: 'Oddiy', cat: 'stationery', lowStock: false },
  { id: 10, name: "Planshet Stendi",      icon: '📱', price: 2000, stock: 4,  rarity: 'Super', cat: 'gadgets',    lowStock: false },
  { id: 11, name: "Grammatika Kitobi",    icon: '📗', price: 400,  stock: 12, rarity: 'Oddiy', cat: 'courses',    lowStock: false },
  { id: 12, name: "Oltin Sirli Quti",     icon: '🎁', price: 1000, stock: 5,  rarity: 'Top',   cat: 'mystery',    lowStock: true  },
]

const CATEGORIES = [
  { key: 'all',        label: 'Hammasi' },
  { key: 'stationery', label: '✏️ Yozuv Buyumlari' },
  { key: 'courses',    label: '📚 Kurslar' },
  { key: 'access',     label: '⭐ Premium Kirish' },
  { key: 'gadgets',    label: '🎧 Gadjetlar' },
  { key: 'mystery',    label: '🎲 Sirli Quti' },
]

const RARITY_STYLE = {
  'Oddiy': { bg: '#e8f5e9', color: '#22C55E' },
  'Kam':   { bg: '#f3e8ff', color: '#7C5CFF' },
  'Super': { bg: '#fff8e1', color: '#F59E0B' },
  'Top':   { bg: '#ffe8ef', color: '#FF4D6A' },
}

// ─── CONFETTI ─────────────────────────────────────────────────────────────────
function spawnConfetti() {
  const colors = ['#348cff', '#FFC83D', '#22C55E', '#FF4D6A', '#7C5CFF']
  for (let i = 0; i < 70; i++) {
    const el = document.createElement('div')
    const size = 6 + Math.random() * 8
    el.style.cssText = `
      position:fixed;left:${Math.random()*100}vw;top:-10px;
      width:${size}px;height:${size}px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      border-radius:${Math.random()>.5?'50%':'3px'};
      z-index:9999;pointer-events:none;
      animation:confettiFall ${1.5+Math.random()}s ease-in ${Math.random()*.8}s forwards;
    `
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 3000)
  }
}

// ─── BANNER CAROUSEL ─────────────────────────────────────────────────────────
function BannerCarousel({ onRedeem }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setCurrent(c => (c + 1) % BANNERS.length), 4000)
    return () => clearInterval(t)
  }, [])

  const prev = () => setCurrent(c => (c - 1 + BANNERS.length) % BANNERS.length)
  const next = () => setCurrent(c => (c + 1) % BANNERS.length)
  const b = BANNERS[current]

  return (
    <div style={{ position: 'relative', marginBottom: 24 }}>
      <div style={{
        background: b.gradient,
        borderRadius: 22,
        padding: '26px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: b.shadow,
        position: 'relative', overflow: 'hidden',
        transition: 'background .5s ease',
        minHeight: 120,
      }}>
        {/* deco circles */}
        <div style={{ position:'absolute', top:-40, right:170, width:180, height:180, background:'rgba(255,255,255,.07)', borderRadius:'50%', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:-50, left:260, width:140, height:140, background:'rgba(255,255,255,.04)', borderRadius:'50%', pointerEvents:'none' }} />

        {/* Left text */}
        <div style={{ zIndex:1 }}>
          <div style={{
            display:'inline-block', background:'rgba(255,255,255,.2)',
            color:'#fff', fontSize:11, fontWeight:700,
            padding:'4px 12px', borderRadius:99, marginBottom:10,
            border:'1px solid rgba(255,255,255,.3)', letterSpacing:.5,
          }}>
            {b.badge}
          </div>
          <div style={{ fontFamily:'Sora,sans-serif', fontSize:22, fontWeight:700, color:'#fff', marginBottom:6 }}>
            {b.title}
          </div>
          <div style={{ fontSize:14, color:'rgba(255,255,255,.78)' }}>
            {b.subtitle} <span style={{ color:'#FFC83D', fontWeight:700 }}>{b.price}</span>
          </div>
        </div>

        {/* Icon */}
        <div style={{ fontSize:76, zIndex:1, filter:'drop-shadow(0 8px 20px rgba(0,0,0,.25))', userSelect:'none' }}>
          {b.icon}
        </div>

        {/* Redeem btn */}
        <button
          onClick={() => onRedeem({ id: b.id, name: b.title, icon: b.icon, price: parseInt(b.price.replace(/\D/g,'')) })}
          style={{
            background:'#fff', color: b.btnColor,
            border:'none', padding:'12px 26px', borderRadius:14,
            fontSize:14, fontWeight:700, cursor:'pointer',
            zIndex:1, fontFamily:'inherit',
            transition:'transform .2s, box-shadow .2s',
            whiteSpace:'nowrap',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform='scale(1.04)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(0,0,0,.15)' }}
          onMouseLeave={e => { e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='none' }}
        >
          Sotib olish
        </button>

        {/* Prev / Next arrows */}
        {[{ dir:-1, side:'left:14px', fn:prev, Icon:ChevronLeft }, { dir:1, side:'right:14px', fn:next, Icon:ChevronRight }].map(({ side, fn, Icon }) => (
          <button key={side} onClick={fn} style={{
            position:'absolute', top:'50%', [side.split(':')[0]]: side.split(':')[1],
            transform:'translateY(-50%)',
            background:'rgba(255,255,255,.22)', border:'1px solid rgba(255,255,255,.35)',
            borderRadius:'50%', width:34, height:34,
            display:'flex', alignItems:'center', justifyContent:'center',
            cursor:'pointer', zIndex:2, backdropFilter:'blur(4px)',
            transition:'background .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.4)'}
            onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.22)'}
          >
            <Icon size={18} color='#fff' />
          </button>
        ))}
      </div>

      {/* Dots */}
      <div style={{ display:'flex', justifyContent:'center', gap:6, marginTop:10 }}>
        {BANNERS.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} style={{
            width: i === current ? 22 : 8,
            height:8, borderRadius:99, border:'none', cursor:'pointer',
            background: i === current ? '#348cff' : '#c8d8f0',
            transition:'all .3s ease', padding:0,
          }} />
        ))}
      </div>
    </div>
  )
}

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function ProductCard({ product, onRedeem }) {
  const [liked, setLiked] = useState(false)
  const [hovered, setHovered] = useState(false)
  const canAfford = MY_COINS >= product.price
  const rs = RARITY_STYLE[product.rarity]

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:'#fff', borderRadius:20, padding:'16px',
        boxShadow: hovered ? '0 16px 40px rgba(52,140,255,.18)' : '0 4px 20px rgba(52,140,255,.08)',
        display:'flex', flexDirection:'column', position:'relative',
        border:`2px solid ${hovered?'#eaf3ff':'transparent'}`,
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        transition:'all .25s ease', height:'100%',
      }}
    >
      <span style={{ position:'absolute', top:12, left:12, background:rs.bg, color:rs.color, fontSize:10, fontWeight:700, padding:'3px 9px', borderRadius:99 }}>
        {product.rarity}
      </span>
      <button
        onClick={() => setLiked(l => !l)}
        style={{ position:'absolute', top:10, right:10, background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'transform .2s' }}
        onMouseEnter={e => e.currentTarget.style.transform='scale(1.3)'}
        onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
      >
        <Heart size={18} fill={liked?'#FF4D6A':'none'} color={liked?'#FF4D6A':'#c0c8d8'} strokeWidth={2} />
      </button>
      <div style={{ height:80, display:'flex', alignItems:'center', justifyContent:'center', fontSize:46, margin:'20px 0 10px', filter:'drop-shadow(0 4px 10px rgba(0,0,0,.10))', transform:hovered?'scale(1.12)':'scale(1)', transition:'transform .25s' }}>
        {product.icon}
      </div>
      <div style={{ fontSize:13, fontWeight:700, marginBottom:5, color:'#1a2540' }}>{product.name}</div>
      <div style={{ fontSize:13, fontWeight:700, color:'#FFC83D', marginBottom:4 }}>🪙 {product.price.toLocaleString()} coin</div>
      <div style={{ fontSize:11, color:product.lowStock?'#FF4D6A':'#8a96b0', fontWeight:product.lowStock?600:400, marginBottom:14, flex:1 }}>
        {product.lowStock ? `🔴 Faqat ${product.stock} ta qoldi!` : `Omborda: ${product.stock} ta`}
      </div>
      <button
        disabled={!canAfford}
        onClick={() => canAfford && onRedeem(product)}
        style={{
          width:'100%', padding:'10px 0', borderRadius:12,
          fontSize:canAfford?13:11, fontWeight:700, border:'none',
          cursor:canAfford?'pointer':'not-allowed',
          background:canAfford?'#348cff':'#f0f2f7',
          color:canAfford?'#fff':'#8a96b0',
          boxShadow:canAfford?'0 4px 12px rgba(52,140,255,.30)':'none',
          transition:'all .2s', fontFamily:'inherit',
        }}
      >
        {canAfford ? 'Sotib olish' : `+${(product.price-MY_COINS).toLocaleString()} coin kerak`}
      </button>
    </div>
  )
}

// ─── PURCHASE MODAL ───────────────────────────────────────────────────────────
function PurchaseModal({ item, onClose, onConfirm }) {
  if (!item) return null
  const after = MY_COINS - item.price
  return (
    <div onClick={e => e.target===e.currentTarget&&onClose()} style={{ position:'fixed', inset:0, background:'rgba(26,37,64,.45)', backdropFilter:'blur(6px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
      <div style={{ background:'#fff', borderRadius:24, padding:36, maxWidth:360, width:'90%', boxShadow:'0 24px 60px rgba(52,140,255,.25)', textAlign:'center', animation:'modalIn .3s cubic-bezier(.34,1.56,.64,1)' }}>
        <div style={{ fontSize:56, marginBottom:16 }}>{item.icon}</div>
        <div style={{ fontSize:20, fontWeight:700, marginBottom:8, color:'#1a2540' }}>{item.name} sotib olasizmi?</div>
        <div style={{ fontSize:14, color:'#8a96b0', marginBottom:24 }}>Coinlaringiz hisobdan chiqariladi</div>
        <div style={{ background:'#eaf3ff', borderRadius:14, padding:14, marginBottom:24, textAlign:'left' }}>
          {[['Narxi:', `🪙 ${item.price.toLocaleString()} coin`, '#FFC83D'], ['Balansingiz:', `🪙 ${MY_COINS.toLocaleString()} coin`, '#1a2540'], ['Keyin qoladi:', `🪙 ${after.toLocaleString()} coin`, '#22C55E']].map(([label, val, color]) => (
            <div key={label} style={{ display:'flex', justifyContent:'space-between', fontSize:14, padding:'4px 0' }}>
              <span style={{ color:'#8a96b0' }}>{label}</span>
              <span style={{ fontWeight:700, color }}>{val}</span>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', gap:12 }}>
          <button onClick={onClose} style={{ flex:1, padding:13, borderRadius:14, border:'2px solid #eaf3ff', background:'transparent', color:'#8a96b0', fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>Bekor qilish</button>
          <button onClick={onConfirm} style={{ flex:1, padding:13, borderRadius:14, border:'none', background:'#348cff', color:'#fff', fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 14px rgba(52,140,255,.4)' }}>✅ Tasdiqlash</button>
        </div>
      </div>
    </div>
  )
}

// ─── SUCCESS ──────────────────────────────────────────────────────────────────
function SuccessOverlay({ visible, title, sub }) {
  if (!visible) return null
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(26,37,64,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000 }}>
      <div style={{ background:'#fff', borderRadius:24, padding:'48px 40px', textAlign:'center', boxShadow:'0 24px 60px rgba(34,197,94,.25)', animation:'successIn .4s cubic-bezier(.34,1.56,.64,1)' }}>
        <div style={{ fontSize:64, marginBottom:16, display:'inline-block', animation:'bounce .6s ease infinite alternate' }}>🎉</div>
        <div style={{ fontSize:22, fontWeight:700, color:'#22C55E', marginBottom:8 }}>{title}</div>
        <div style={{ fontSize:14, color:'#8a96b0' }}>{sub}</div>
      </div>
    </div>
  )
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
const Shop = () => {
  const [activeTab, setActiveTab] = useState('all')
  const [modalItem, setModalItem] = useState(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [successMsg, setSuccessMsg] = useState({ title:'', sub:'' })

  const filtered = activeTab==='all' ? PRODUCTS : PRODUCTS.filter(p=>p.cat===activeTab)

  const confirmPurchase = () => {
    setModalItem(null)
    setSuccessMsg({ title:"Tabriklaymiz! 🎊", sub:"Sovg'angiz muvaffaqiyatli sotib olindi!" })
    setShowSuccess(true)
    spawnConfetti()
    setTimeout(() => setShowSuccess(false), 2500)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap');
        *{box-sizing:border-box}
        @keyframes modalIn{from{transform:scale(.85) translateY(20px);opacity:0}to{transform:scale(1) translateY(0);opacity:1}}
        @keyframes successIn{from{transform:scale(.8)}to{transform:scale(1)}}
        @keyframes bounce{from{transform:translateY(0)}to{transform:translateY(-10px)}}
        @keyframes confettiFall{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(110vh) rotate(720deg);opacity:0}}
      `}</style>

      <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", background:'#f0f5ff', minHeight:'100vh', padding:'28px 28px 40px', color:'#1a2540' }}>

        {/* HEADER */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:22, gap:16, flexWrap:'wrap' }}>
          <div>
            <h1 style={{ fontFamily:'Sora,sans-serif', fontSize:26, fontWeight:800, marginBottom:4 }}>Mukofotlar Do'koni 🛍️</h1>
            <p style={{ fontSize:14, color:'#8a96b0' }}>Coinlar yig'ib sovg'alar oling va o'zingizni rivojlantiring!</p>
          </div>
          <div style={{ display:'flex', gap:12, alignItems:'center', flexShrink:0 }}>
            <div style={{ background:'linear-gradient(135deg,#348cff,#5b6eff)', borderRadius:18, padding:'13px 20px', color:'#fff', display:'flex', alignItems:'center', gap:12, boxShadow:'0 8px 24px rgba(52,140,255,.35)', minWidth:145 }}>
              <span style={{ fontSize:26 }}>🪙</span>
              <div>
                <div style={{ fontSize:21, fontWeight:800, fontFamily:'Sora,sans-serif' }}>1,250</div>
                <div style={{ fontSize:11, opacity:.8 }}>Mening Coinlarim</div>
              </div>
            </div>
            <div style={{ background:'#fff', borderRadius:18, padding:'13px 18px', boxShadow:'0 4px 20px rgba(52,140,255,.10)', minWidth:170 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                <span style={{ fontSize:18 }}>🛡️</span>
                <span style={{ fontSize:13, fontWeight:700 }}>Kumush Kashfiyotchi</span>
                <span style={{ fontSize:11, color:'#8a96b0', marginLeft:'auto' }}>650/1000</span>
              </div>
              <div style={{ height:6, background:'#eaf3ff', borderRadius:99, overflow:'hidden' }}>
                <div style={{ height:'100%', width:'65%', background:'linear-gradient(90deg,#348cff,#7C5CFF)', borderRadius:99 }} />
              </div>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
          {[
            { icon:'🪙', val:'1,250',  lbl:'Mening Coinlarim', bg:'#eaf3ff', color:'#348cff' },
            { icon:'🎁', val:'4',       lbl:'Sotib Olingan',    bg:'#f3e8ff', color:'#7C5CFF' },
            { icon:'🔥', val:'300',     lbl:'Haftalik Bonus',   bg:'#fef9ee', color:'#F59E0B' },
            { icon:'🏆', val:'AirPods', lbl:'Eng Ommabop',      bg:'#f0fdf4', color:'#22C55E' },
          ].map(s => (
            <div key={s.lbl}
              style={{ background:'#fff', borderRadius:16, padding:'16px 18px', boxShadow:'0 4px 20px rgba(52,140,255,.08)', display:'flex', alignItems:'center', gap:14, transition:'transform .2s, box-shadow .2s', cursor:'default' }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 12px 36px rgba(52,140,255,.18)' }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 4px 20px rgba(52,140,255,.08)' }}
            >
              <div style={{ width:44, height:44, borderRadius:13, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:21, flexShrink:0 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize:s.lbl==='Eng Ommabop'?14:20, fontWeight:800, fontFamily:'Sora,sans-serif', color:s.color }}>{s.val}</div>
                <div style={{ fontSize:12, color:'#8a96b0', marginTop:2 }}>{s.lbl}</div>
              </div>
            </div>
          ))}
        </div>

        {/* CATEGORIES */}
        <div style={{ display:'flex', gap:8, marginBottom:18, flexWrap:'wrap' }}>
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={()=>setActiveTab(c.key)} style={{
              padding:'9px 18px', borderRadius:99, fontSize:13, fontWeight:600,
              border:'none', cursor:'pointer', fontFamily:'inherit', transition:'all .2s',
              background: activeTab===c.key ? '#348cff' : '#fff',
              color: activeTab===c.key ? '#fff' : '#348cff',
              boxShadow: activeTab===c.key ? '0 4px 14px rgba(52,140,255,.35)' : '0 2px 8px rgba(52,140,255,.08)',
            }}>
              {c.label}
            </button>
          ))}
        </div>

        {/* BANNER CAROUSEL */}
        <BannerCarousel onRedeem={setModalItem} />

        {/* PRODUCTS GRID */}
        <div style={{ fontSize:17, fontWeight:700, fontFamily:'Sora,sans-serif', marginBottom:16 }}>
          🛒 Mahsulotlar
          <span style={{ fontSize:13, color:'#8a96b0', fontWeight:500, marginLeft:8 }}>({filtered.length} ta)</span>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(170px,1fr))', gap:16 }}>
          {filtered.map(p => (
            <ProductCard key={p.id} product={p} onRedeem={setModalItem} />
          ))}
        </div>

      </div>

      <PurchaseModal item={modalItem} onClose={()=>setModalItem(null)} onConfirm={confirmPurchase} />
      <SuccessOverlay visible={showSuccess} title={successMsg.title} sub={successMsg.sub} />
    </>
  )
}

export default Shop