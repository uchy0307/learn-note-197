import { useEffect, useMemo, useRef, useState } from 'react'

const APP_NUM = '197'
const SLUG = 'parent-voice'
const TITLE = '親の声かけ集'
const KIND = 'FLASH'
const KEY = (k) => `LN_${APP_NUM}_${SLUG}_${k}`

function pingMeta() {
  try {
    const k = KEY('meta')
    const cur = JSON.parse(localStorage.getItem(k) || '{}')
    const now = new Date().toISOString()
    const next = {
      app: APP_NUM,
      slug: SLUG,
      title: TITLE,
      kind: KIND,
      firstUsed: cur.firstUsed || now,
      lastUsed: now,
      count: (cur.count || 0) + 1,
    }
    localStorage.setItem(k, JSON.stringify(next))
  } catch {}
}

function useLocalState(name, initial) {
  const k = KEY(name)
  const [v, setV] = useState(() => {
    try {
      const r = localStorage.getItem(k)
      return r ? JSON.parse(r) : initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(k, JSON.stringify(v)) } catch {}
  }, [k, v])
  return [v, setV]
}

function exportData() {
  const out = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(`LN_${APP_NUM}_${SLUG}_`)) {
      try { out[k] = JSON.parse(localStorage.getItem(k)) } catch { out[k] = localStorage.getItem(k) }
    }
  }
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `learn-note-${APP_NUM}-${SLUG}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #2d1b69 100%)', color: '#fff', fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif', padding: '20px 16px 80px' },
  wrap: { maxWidth: 720, margin: '0 auto' },
  h: { fontSize: 24, fontWeight: 800, margin: '8px 0 4px', letterSpacing: 0.5 },
  sub: { fontSize: 12, color: '#c4b5fd', marginBottom: 18 },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, marginBottom: 14, backdropFilter: 'blur(8px)' },
  btn: { background: 'linear-gradient(90deg,#7c3aed,#ec4899)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 14 },
  btnAlt: { background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13 },
  input: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' },
  ta: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', minHeight: 80, resize: 'vertical', boxSizing: 'border-box' },
  row: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  badge: { display: 'inline-block', padding: '2px 8px', background: 'rgba(124,58,237,0.3)', borderRadius: 6, fontSize: 11, marginRight: 6 },
  small: { fontSize: 11, color: '#a78bfa', marginTop: 4 },
}

function Widget() {
  const [cards, setCards] = useLocalState('cards', [{"f": "叱るのではなくまず", "b": "事実を一緒に確認する"}, {"f": "成果ではなく褒めるなら", "b": "工夫したプロセス"}, {"f": "宿題やる気が出ない時", "b": "今日やる量を子と一緒に決める"}])
  const [i, setI] = useState(0)
  const [show, setShow] = useState(false)
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const cur = cards[i] || { f: '（カードなし）', b: '' }
  return (
    <div>
      <div style={styles.card}>
        <div style={{minHeight: 120, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', cursor:'pointer'}} onClick={() => setShow(s=>!s)}>
          <div style={{fontSize: 22, fontWeight: 700, textAlign:'center'}}>{show ? cur.b : cur.f}</div>
          <div style={{fontSize: 11, marginTop: 8, color:'#a78bfa'}}>タップで{show?'表':'裏'}に</div>
        </div>
        <div style={{...styles.row, justifyContent:'center', marginTop:12}}>
          <button style={styles.btnAlt} onClick={() => { setI(x => Math.max(0,x-1)); setShow(false) }}>← 前</button>
          <span style={{fontSize:13}}>{cards.length===0?0:i+1} / {cards.length}</span>
          <button style={styles.btnAlt} onClick={() => { setI(x => Math.min(cards.length-1,x+1)); setShow(false) }}>次 →</button>
        </div>
      </div>
      <div style={styles.card}>
        <div style={{fontSize:13, marginBottom:8}}>カードを追加</div>
        <input style={styles.input} placeholder="表面" value={front} onChange={e=>setFront(e.target.value)} />
        <div style={{height:8}} />
        <input style={styles.input} placeholder="裏面" value={back} onChange={e=>setBack(e.target.value)} />
        <div style={{height:8}} />
        <div style={styles.row}>
          <button style={styles.btn} onClick={() => { if(!front) return; setCards(c=>[...c,{f:front,b:back}]); setFront(''); setBack('') }}>追加</button>
          <button style={styles.btnAlt} onClick={() => { if(cards.length===0) return; setCards(c=>c.filter((_,j)=>j!==i)); setI(0); setShow(false) }}>このカード削除</button>
          <button style={styles.btnAlt} onClick={() => { setCards(c=>[...c].sort(()=>Math.random()-0.5)); setI(0); setShow(false) }}>シャッフル</button>
        </div>
      </div>
    </div>
  )
}

function App() {
  useEffect(() => { pingMeta() }, [])
  return (
    <div style={styles.page}>
      <div style={styles.wrap}>
        <div style={{...styles.row, justifyContent: 'space-between'}}>
          <span style={styles.badge}>app197</span>
          <span style={styles.badge}>{KIND}</span>
        </div>
        <h1 style={styles.h}>{TITLE}</h1>
        <div style={styles.sub}>学習Note 200本｜APIゼロ・永久動作｜happyhappy</div>
        <Widget />
        <div style={{...styles.card, marginTop: 24}}>
          <div style={{fontSize: 13, marginBottom: 8}}>📤 データをエクスポート（app000で集計に使えます）</div>
          <button style={styles.btnAlt} onClick={exportData}>JSONダウンロード</button>
        </div>
        <div style={styles.small}>このアプリのデータは端末内（localStorage）にのみ保存されます。</div>
      </div>
    </div>
  )
}

export default App
