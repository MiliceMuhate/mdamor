import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Avatar from '../components/Avatar.jsx'
import LevelBadge from '../components/LevelBadge.jsx'
import { timeAgo } from '../time'

export default function Matches() {
  const [matches, setMatches] = useState(null)

  useEffect(() => {
    api('/matches').then(setMatches).catch(() => setMatches([]))
  }, [])

  if (!matches) return <div className="page-loading"><span className="spinner" /></div>

  const fresh = matches.filter((m) => !m.last_message)
  const talking = matches.filter((m) => m.last_message)

  return (
    <div className="page page--narrow">
      <header className="page__head">
        <h1>Conversas</h1>
        <p className="muted">As pessoas com quem a magia aconteceu.</p>
      </header>

      {matches.length === 0 && (
        <div className="empty card">
          <span className="deck__empty-glyph">✿</span>
          <h3>Ainda sem matches</h3>
          <p className="muted">Continua a descobrir — quando os dois gostarem, aparece aqui.</p>
          <Link to="/descobrir" className="btn btn--primary">Descobrir pessoas</Link>
        </div>
      )}

      {fresh.length > 0 && (
        <section className="new-matches">
          <h3 className="section-title">Novos matches</h3>
          <div className="new-matches__row">
            {fresh.map((m) => (
              <Link key={m.id} to={`/matches/${m.id}`} className="new-match">
                <Avatar user={m.user} size={72} />
                <span>{m.user.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {talking.length > 0 && (
        <section>
          <h3 className="section-title">Mensagens</h3>
          <ul className="threads card">
            {talking.map((m) => (
              <li key={m.id}>
                <Link to={`/matches/${m.id}`} className="thread">
                  <Avatar user={m.user} size={52} />
                  <div className="thread__body">
                    <div className="thread__top">
                      <strong>{m.user.name}</strong>
                      <LevelBadge level={m.user.level} small />
                      <small className="muted thread__time">{timeAgo(m.last_at)}</small>
                    </div>
                    <p className="muted thread__preview">{m.last_message}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
