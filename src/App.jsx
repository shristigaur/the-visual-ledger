import React, { useEffect, useMemo, useState } from 'react'
import './App.css'

const uuid = () => Math.random().toString(36).slice(2, 9)
const nowISO = () => new Date().toISOString()

const sampleImage = (color, label = '') => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='100%' height='100%' fill='${color}'/><text x='50%' y='50%' font-size='24' text-anchor='middle' fill='white' dy='.3em'>${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const initialUsers = { alice: { id: 'alice', name: 'Alice', trust: 3 }, bob: { id: 'bob', name: 'Bob', trust: 2 } }
const initialPosts = [
  { id: 'p1', title: 'Blue Wallet', type: 'Missing', status: 'Unverified', category: 'Wallet', area: 'Park Street', desc: 'Small blue leather wallet.', images: [sampleImage('#2b6cb0', 'Wallet')], userId: 'alice', createdAt: nowISO() },
  { id: 'p2', title: 'Lost Keys', type: 'Found', status: 'Location-Verified', category: 'Keys', area: 'Downtown', desc: 'Set of keys with a red fob.', images: [sampleImage('#e53e3e', 'Keys')], userId: 'bob', createdAt: nowISO() },
]

function Badge({ status }) { const color = { Unverified: '#cbd5e1', 'Location-Verified': '#48bb78', 'In-Review': '#f6ad55', Claimed: '#63b3ed', Resolved: '#805ad5' }[status] || '#a0aec0'; return <span className="badge" style={{ background: color }}>{status}</span> }
function Reputation({ user }) { const stars = '★'.repeat(user.trust) + '☆'.repeat(5 - user.trust); return <span className="rep" title={`Trust level ${user.trust}`}> {stars} </span> }
function Thumb({ src }) {
  const placeholder = sampleImage('#334155', 'No Image')
  return <img src={src || placeholder} alt="thumb" className="thumb" />
}

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { err: null } }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err, info) { console.error('ErrorBoundary caught', err, info) }
  render() { if (this.state.err) return (<div style={{ padding: 20, background: '#ffeef0', color: '#611', fontFamily: 'monospace' }}><h2>Application error (dev)</h2><pre style={{ whiteSpace: 'pre-wrap' }}>{String(this.state.err && (this.state.err.stack || this.state.err))}</pre></div>); return this.props.children }
}

export default function App() {
  const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:4001'
  const [users, setUsers] = useState(initialUsers)
  const [posts, setPosts] = useState(() => { try { const r = localStorage.getItem('ledger.posts'); if (r) return JSON.parse(r) } catch (e) {} return initialPosts })
  const [currentUserId, setCurrentUserId] = useState('alice')
  const [filter, setFilter] = useState({ type: 'All', status: 'All', area: '', category: 'All' })
  const [view, setView] = useState('ledger')
  const [events, setEvents] = useState(() => { try { const r = localStorage.getItem('ledger.events'); if (r) return JSON.parse(r) } catch (e) {} return [] })
  const [backendHistory, setBackendHistory] = useState({ items: [], users: [] })

  useEffect(() => { try { localStorage.setItem('ledger.posts', JSON.stringify(posts)) } catch (e) {} }, [posts])
  useEffect(() => { try { localStorage.setItem('ledger.events', JSON.stringify(events)) } catch (e) {} }, [events])

  // load backend history data (items + users) for the History page
  useEffect(() => {
    let mounted = true
    async function loadHistory() {
      try {
        const [itemsRes, usersRes] = await Promise.all([
          fetch(`${apiBase}/api/items`),
          fetch(`${apiBase}/api/users`)
        ])
        const items = itemsRes.ok ? await itemsRes.json() : []
        const users = usersRes.ok ? await usersRes.json() : []
        if (!mounted) return
        setBackendHistory({ items, users })
        pushEvent('backend.history.loaded', { items: items.length, users: users.length })
      } catch (e) {
        // ignore network errors
      }
    }
    loadHistory()
    return () => { mounted = false }
  }, [])

  // Load items from backend if available (falls back to local posts if request fails)
  useEffect(() => {
    let mounted = true
    async function loadItems() {
      try {
        const res = await fetch(`${apiBase}/api/items`)
        if (!mounted) return
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length) {
            // normalize variations: some documents use `image` (single) and some `images` (array)
            const normalized = data.map(d => {
              const copy = { ...d }
              if (!Array.isArray(copy.images)) {
                if (copy.image) copy.images = [copy.image]
                else copy.images = []
              }
              return copy
            })
            setPosts(normalized)
            pushEvent('items.loaded', { count: data.length })
          }
        }
      } catch (e) {
        // ignore — keep local posts
      }
    }
    loadItems()
    return () => { mounted = false }
  }, [])

  function pushEvent(type, payload) { const ev = { id: uuid(), type, payload, at: nowISO() }; setEvents(s => [ev, ...s]) }

    function CreatePost() {
    const [title, setTitle] = useState('')
    const [area, setArea] = useState('')
      const [desc, setDesc] = useState('')
      const [file, setFile] = useState(null)
      const [uploading, setUploading] = useState(false)
    const [postType, setPostType] = useState('Missing')
    const [solved, setSolved] = useState(false)

    async function doPost() {
      const p = { id: uuid(), title: title || 'Untitled', type: postType, solved: solved, status: 'Unverified', category: 'Other', area, desc, images: [], userId: currentUserId, createdAt: nowISO() }
      // optimistic local update
      setPosts(s => [p, ...s])
      pushEvent('post.created', { postId: p.id, title: p.title, userId: p.userId })
  setTitle(''); setArea(''); setDesc(''); setPostType('Missing'); setSolved(false)
      // try to persist to backend
      try {
        let images = []
        if (file) {
          setUploading(true)
          // create a FormData and upload file to /api/items/:id/photo
          const fd = new FormData()
          fd.append('photo', file)
          // perform a temporary create so we have an id (server accepts images for existing id)
          const tmp = await fetch(`${apiBase}/api/items`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p, images: [] }) })
          const tmpDoc = tmp.ok ? await tmp.json() : null
          const targetId = tmpDoc ? tmpDoc._id || tmpDoc.id || tmpDoc.id : p.id
          const up = await fetch(`${apiBase}/api/items/${targetId}/photo`, { method: 'POST', body: fd })
          if (up.ok) {
            const info = await up.json()
            images = [info.url || `/uploads/images/${info.filename}`]
          }
          setUploading(false)
        }
        const res = await fetch(`${apiBase}/api/items`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) })
        if (res.ok) {
          const saved = await res.json()
          // replace optimistic post with server authoritative one (match by id where possible)
          const final = { ...saved }
          if (images.length) final.images = images
          setPosts(s => s.map(item => (item.id === p.id ? final : item)))
          pushEvent('post.synced', { postId: saved.id })
        } else {
          pushEvent('post.sync_failed', { postId: p.id, status: res.status })
        }
      } catch (e) {
        pushEvent('post.sync_error', { postId: p.id })
      }
    }
        return (
      <div className="card form">
        <h3>Create a Post</h3>
        <div className="row"><label>Title</label><input value={title} onChange={e => setTitle(e.target.value)} /></div>
        <div className="row"><label>Area</label><input value={area} onChange={e => setArea(e.target.value)} /></div>
        <div className="row"><label>Description</label><textarea value={desc} onChange={e => setDesc(e.target.value)} /></div>
        <div className="row"><label>Type</label><select value={postType} onChange={e => setPostType(e.target.value)}><option value="Missing">Missing</option><option value="Found">Found</option></select></div>
        <div className="row"><label>Solved</label><input type="checkbox" checked={solved} onChange={e => setSolved(e.target.checked)} /></div>
        <div className="row"><label>Photo</label><input type="file" accept="image/*" onChange={e => setFile(e.target.files && e.target.files[0])} /></div>
        <div className="row actions"><button onClick={doPost} disabled={uploading}>{uploading ? 'Uploading…' : 'Post'}</button></div>
      </div>
    )
  }

  function PostCard({ p }) {
    const user = users[p.userId] || { name: p.userId, trust: 1 }
    const toggleSolved = () => {
      setPosts(s => s.map(item => item.id === p.id ? { ...item, solved: !item.solved } : item))
      pushEvent('post.solved_toggled', { postId: p.id, now: !p.solved })
    }
    return (
      <div className="post">
        <div className="post-left"><Thumb src={p.images?.[0]} /></div>
        <div className="post-main">
          <div className="post-head">
            <h4>{p.title}</h4>
            <div className="meta">
              <span className="type">{p.type}</span>
              <Badge status={p.status} />
              {p.solved && <span className="badge solved">Solved</span>}
            </div>
          </div>
          <div className="post-body">{p.desc}</div>
          <div className="post-foot">
            <small>{p.area} • {new Date(p.createdAt).toLocaleString()}</small>
            <div className="user">{user.name} <Reputation user={user} /></div>
            <div className="actions-inline"><button onClick={toggleSolved}>{p.solved ? 'Mark Unsolved' : 'Mark Solved'}</button></div>
          </div>
        </div>
      </div>
    )
  }

  function UsersList() { return (<div className="card"><h3>Users</h3><ul>{Object.values(users).map(u => <li key={u.id}>{u.name} — trust {u.trust}</li>)}</ul></div>) }

  function UserBlogs({ userId }){
    const [blogs, setBlogs] = useState(() => { try { const r = localStorage.getItem('ledger.blogs'); if (r) return JSON.parse(r) } catch (e) {} return [] })
    const [title, setTitle] = useState('')
    const [body, setBody] = useState('')

    useEffect(() => { try { localStorage.setItem('ledger.blogs', JSON.stringify(blogs)) } catch (e) {} }, [blogs])

    function addBlog(){
      if (!title && !body) return
      const b = { id: uuid(), title: title || 'Untitled', body, author: userId, createdAt: nowISO(), comments: [] }
      setBlogs(s => [b, ...s])
      setTitle(''); setBody('')
      pushEvent('blog.created', { blogId: b.id, by: userId })
    }

    function addComment(blogId, text, parentId = null){
      setBlogs(s => s.map(b => {
        if (b.id !== blogId) return b
        const c = { id: uuid(), text, by: userId, createdAt: nowISO(), replies: [], parentId }
        if (!parentId) b.comments = [...(b.comments||[]), c]
        else {
          // add reply to parent comment
          b.comments = (b.comments||[]).map(cm => cm.id === parentId ? { ...cm, replies: [...(cm.replies||[]), c] } : cm)
        }
        return { ...b }
      }))
      pushEvent('blog.comment', { blogId, by: userId, parentId })
    }

    return (<div className="card">
      <h3>Blogs</h3>
      <div className="row"><label>Title</label><input value={title} onChange={e=>setTitle(e.target.value)} /></div>
      <div className="row"><label>Body</label><textarea value={body} onChange={e=>setBody(e.target.value)} /></div>
      <div className="row actions"><button onClick={addBlog}>Publish</button></div>
      <div style={{marginTop:12}}>
        {blogs.map(b => (<div key={b.id} className="card" style={{marginBottom:10}}>
          <strong>{b.title}</strong>
          <div className="muted">by {b.author} • {new Date(b.createdAt).toLocaleString()}</div>
          <div style={{marginTop:8}}>{b.body}</div>
          <div style={{marginTop:8}}>
            <CommentsList comments={b.comments||[]} blogId={b.id} onReply={(blogId, parentId, text) => addComment(blogId, text, parentId)} />
            <CommentBox onSubmit={text => addComment(b.id, text)} placeholder="Add a comment..." />
          </div>
        </div>))}
      </div>
    </div>)
  }

  function CommentBox({ onSubmit, placeholder }){
    const [txt, setTxt] = useState('')
    return (<div className="row small" style={{marginTop:8}}><input value={txt} onChange={e=>setTxt(e.target.value)} placeholder={placeholder} /><button onClick={()=>{ if (!txt) return; onSubmit(txt); setTxt('') }}>Reply</button></div>)
  }

  function CommentsList({ comments, blogId, onReply }){
    return (<div style={{marginTop:8}}>{comments.map(c => (<div key={c.id} style={{borderTop:'1px solid rgba(255,255,255,0.03)',paddingTop:8,marginTop:8}}>
      <div className="muted">{c.by} • {new Date(c.createdAt).toLocaleString()}</div>
      <div>{c.text}</div>
      {c.replies && c.replies.length > 0 && (<div style={{marginLeft:12,marginTop:8}}>{c.replies.map(r => (<div key={r.id} style={{borderLeft:'2px solid rgba(255,255,255,0.03)',paddingLeft:8,marginTop:6}}><div className="muted">{r.by} • {new Date(r.createdAt).toLocaleString()}</div><div>{r.text}</div></div>))}</div>)}
      <CommentBox onSubmit={text => onReply(blogId, c.id, text)} placeholder="Reply to this comment..." />
    </div>))}</div>)
  }

  const filtered = useMemo(() => posts.filter(p => (filter.type === 'All' || p.type === filter.type) && (filter.status === 'All' || p.status === filter.status) && (filter.category === 'All' || p.category === filter.category) && (!filter.area || p.area.toLowerCase().includes(filter.area.toLowerCase()))), [posts, filter])

  return (
    <ErrorBoundary>
      <div className="app">
        <header>
          <h1>The Visual Ledger <small>(The Neighborhood Alchemist V2)</small></h1>
          <div className="controls">
            <label>View as<select value={currentUserId} onChange={e => setCurrentUserId(e.target.value)}>{Object.values(users).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
            <label style={{ marginLeft: 8 }}>Page<select value={view} onChange={e => setView(e.target.value)}><option value="ledger">Ledger</option><option value="users">Users</option><option value="history">History</option></select></label>
          </div>
        </header>

        <main>
          <aside>
            <CreatePost />
            <div className="card"><h3>Reverse Image Search</h3><p className="muted">Client-side demo.</p></div>
            {view === 'users' && <UsersList />}
          </aside>

          <section>
            {view === 'ledger' && (<><h2>Ledger</h2><div className="list">{filtered.map(p => <PostCard key={p.id} p={p} />)}{filtered.length === 0 && <p className="muted">No posts match your filters.</p>}</div></>)}
            {view === 'users' && (<div>
                <div className="card"><h3>Select a user from the left to view their posts.</h3></div>
                <UserBlogs userId={currentUserId} />
              </div>)}
            {view === 'history' && <div className="card"><h3>History</h3>
              <h4>Client Events</h4>
              <ul>{events.map(ev => <li key={ev.id}><strong>{ev.type}</strong> <small>{new Date(ev.at).toLocaleString()}</small><div>{JSON.stringify(ev.payload)}</div></li>)}</ul>
              <hr />
              <h4>Backend Items ({backendHistory.items.length})</h4>
              <ul>{backendHistory.items.map(it => <li key={it._id || it.id}><strong>{it.title || it.title}</strong> <small>{it.createdAt}</small><div>{it.images && it.images.length ? <img src={it.images[0]} alt="hist" style={{height:80,display:'block',marginTop:6}} /> : <small className="muted">no image</small>}</div><pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(it, null, 2)}</pre></li>)}</ul>
              <hr />
              <h4>Backend Users ({backendHistory.users.length})</h4>
              <ul>{backendHistory.users.map(u => <li key={u.id}>{u.name || u.username} — trust {u.trust} <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(u, null, 2)}</pre></li>)}</ul>
            </div>}
          </section>
        </main>

        <footer><small>Demo client-only implementation.</small></footer>
      </div>
    </ErrorBoundary>
  )
}

