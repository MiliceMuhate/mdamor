import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth.jsx'
import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import SwipeCard from '../components/SwipeCard.jsx'
import { levelName } from '../levels'

function MatchModal({ me, match, onClose }) {
  const navigate = useNavigate()
  return (
    <div className="modal modal--match" role="dialog" aria-modal="true">
      <div className="modal__box match-box">
        <p className="eyebrow"><Icon name="sparkle" size={14} /> Aconteceu a magia</p>
        <h2>É um match!</h2>
        <p className="muted">Tu e {match.user.name} gostaram um do outro.</p>
        <div className="match-box__pair">
          <Avatar user={me} size={96} />
          <span className="match-box__heart"><Icon name="heart" size={22} filled /></span>
          <Avatar user={match.user} size={96} />
        </div>
        <button className="btn btn--primary btn--block" onClick={() => navigate(`/matches/${match.match_id}`)}>
          Enviar mensagem
        </button>
        <button className="btn btn--ghost btn--block" onClick={onClose}>Continuar a descobrir</button>
      </div>
    </div>
  )
}

export default function Discover() {
  const { user } = useAuth()
  const [deck, setDeck] = useState([])
  const [loading, setLoading] = useState(true)
  const [exit, setExit] = useState(null) // { id, dir }
  const [match, setMatch] = useState(null)
  const [likes, setLikes] = useState(0)
  const [error, setError] = useState('')
  const busy = useRef(false)

  const load = useCallback(async () => {
    try {
      const people = await api('/discover')
      setDeck((d) => {
        const ids = new Set(d.map((p) => p.id))
        return [...d, ...people.filter((p) => !ids.has(p.id))]
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    api('/likes/count').then((r) => setLikes(r.count)).catch(() => {})
  }, [load])

  const decide = useCallback(
    (liked) => {
      const top = deck[0]
      if (!top || busy.current) return
      busy.current = true
      setExit({ id: top.id, dir: liked ? 'like' : 'pass' })

      const request = api('/swipe', { method: 'POST', body: { target_id: top.id, liked } })
      request.catch(() => {}) // o erro é tratado depois da animação
      setTimeout(async () => {
        setDeck((d) => d.filter((p) => p.id !== top.id))
        setExit(null)
        busy.current = false
        try {
          const res = await request
          if (res.matched) {
            setMatch(res)
            setLikes((n) => Math.max(0, n - 1))
          }
        } catch (err) {
          setError(err.message)
        }
        if (deck.length <= 3) load()
      }, 380)
    },
    [deck, load],
  )

  useEffect(() => {
    function onKey(e) {
      if (match) return
      if (e.key === 'ArrowRight') decide(true)
      if (e.key === 'ArrowLeft') decide(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [decide, match])

  const visible = deck.slice(0, 3)

  return (
    <div className="discover">
      <div className="discover__head">
        <span className="muted discover__title">Pessoas do nível <strong>{levelName(user.level)}</strong></span>
        {likes > 0 && (
          <span className="likes-pill">
            <Icon name="heart" size={14} filled /> {likes} {likes === 1 ? 'pessoa gostou' : 'pessoas gostaram'} de ti
          </span>
        )}
      </div>

      <div className="deck">
        {loading ? (
          <div className="deck__empty"><span className="spinner" /></div>
        ) : visible.length === 0 ? (
          <div className="deck__empty">
            <span className="deck__empty-glyph">❀</span>
            <h3>Por agora é tudo</h3>
            <p className="muted">Já viste todas as pessoas do teu nível. Volta mais tarde — a magia não pára.</p>
            <Link to="/matches" className="btn btn--soft">Ver conversas</Link>
          </div>
        ) : (
          visible
            .map((p, i) => (
              <SwipeCard
                key={p.id}
                person={p}
                depth={i}
                exitDir={exit?.id === p.id ? exit.dir : null}
                onSwipe={decide}
              />
            ))
            .reverse()
        )}
      </div>

      {error && <p className="form__error center">{error}</p>}

      {visible.length > 0 && (
        <div className="deck__actions">
          <button className="round-btn round-btn--pass" onClick={() => decide(false)} aria-label="Passar">
            <Icon name="x" size={26} />
          </button>
          <button className="round-btn round-btn--like" onClick={() => decide(true)} aria-label="Gostar">
            <Icon name="heart" size={28} filled />
          </button>
        </div>
      )}
      <p className="hint center deck__hint">Arrasta o cartão ou usa as setas ← →</p>

      {match && <MatchModal me={user} match={match} onClose={() => setMatch(null)} />}
    </div>
  )
}
