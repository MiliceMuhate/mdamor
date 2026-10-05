import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth.jsx'
import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import { clock } from '../time'

const POLL_MS = 3000

export default function Chat() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [match, setMatch] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const lastId = useRef(0)
  const bottom = useRef(null)

  useEffect(() => {
    let alive = true
    lastId.current = 0
    setMessages([])
    api(`/matches/${id}`).then(setMatch).catch(() => navigate('/matches', { replace: true }))

    async function poll() {
      try {
        const fresh = await api(`/matches/${id}/messages?after=${lastId.current}`)
        if (!alive || fresh.length === 0) return
        lastId.current = fresh[fresh.length - 1].id
        setMessages((m) => {
          const ids = new Set(m.map((x) => x.id))
          return [...m, ...fresh.filter((x) => !ids.has(x.id))]
        })
      } catch {
        /* tenta de novo no próximo ciclo */
      }
    }
    poll()
    const timer = setInterval(poll, POLL_MS)
    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [id, navigate])

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  async function send(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    setText('')
    setError('')
    try {
      const msg = await api(`/matches/${id}/messages`, { method: 'POST', body: { body } })
      lastId.current = Math.max(lastId.current, msg.id)
      setMessages((m) => (m.some((x) => x.id === msg.id) ? m : [...m, msg]))
    } catch (err) {
      setError(err.message)
      setText(body)
    }
  }

  async function unmatch() {
    if (!window.confirm(`Desfazer o match com ${match.user.name}? A conversa será apagada.`)) return
    await api(`/matches/${id}`, { method: 'DELETE' })
    navigate('/matches', { replace: true })
  }

  if (!match) return <div className="page-loading"><span className="spinner" /></div>

  return (
    <div className="chat">
      <header className="chat__head">
        <Link to="/matches" className="icon-btn" aria-label="Voltar"><Icon name="back" /></Link>
        <Avatar user={match.user} size={44} />
        <div className="chat__who">
          <strong>{match.user.name}, {match.user.age}</strong>
          <small className="muted">{match.user.city}</small>
        </div>
        <button className="btn btn--ghost btn--small" onClick={unmatch}>Desfazer</button>
      </header>

      <div className="chat__body">
        {messages.length === 0 && (
          <div className="chat__intro">
            <Avatar user={match.user} size={88} />
            <p>Fizeste match com <strong>{match.user.name}</strong>.</p>
            <p className="muted">Quebra o gelo — um “olá” simpático faz milagres.</p>
          </div>
        )}
        {messages.map((m, i) => {
          const mine = m.sender_id === user.id
          const prev = messages[i - 1]
          const grouped = prev && prev.sender_id === m.sender_id
          return (
            <div key={m.id} className={`bubble-row ${mine ? 'is-mine' : ''} ${grouped ? 'is-grouped' : ''}`}>
              <div className="bubble">
                {m.body}
                <time>{clock(m.created_at)}</time>
              </div>
            </div>
          )
        })}
        <div ref={bottom} />
      </div>

      {error && <p className="form__error center">{error}</p>}
      <form className="chat__form" onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escreve uma mensagem…"
          maxLength={1000}
          autoFocus
        />
        <button className="round-btn round-btn--send" disabled={!text.trim()} aria-label="Enviar">
          <Icon name="send" size={20} />
        </button>
      </form>
    </div>
  )
}
