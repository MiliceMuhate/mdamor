import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth.jsx'
import Icon from '../components/Icon.jsx'
import { LEVEL_META, daysLeft, levelName } from '../levels'
import { shortDate } from '../time'

function PayModal({ level, onClose, onPaid }) {
  const [method, setMethod] = useState('mpesa')
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState('form') // form | waiting
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    setStep('waiting')
    try {
      // Simula o tempo de confirmação do USSD no telemóvel.
      await new Promise((r) => setTimeout(r, 1600))
      const user = await api('/payments', { method: 'POST', body: { level: level.key, method, phone: phone.replace(/\s/g, '') } })
      onPaid(user)
    } catch (err) {
      setError(err.message)
      setStep('form')
    }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal__box" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Fechar"><Icon name="x" size={18} /></button>
        <p className="eyebrow">Pagamento</p>
        <h2>{level.name}</h2>
        <p className="pay__amount">{level.price} <small>MT</small></p>

        {step === 'waiting' ? (
          <div className="pay__waiting">
            <span className="spinner" />
            <p>Confirma o pagamento no teu telemóvel…</p>
            <small className="muted">Enviámos um pedido para {phone}</small>
          </div>
        ) : (
          <form className="form" onSubmit={submit}>
            <div className="pay__methods">
              {[['mpesa', 'M-Pesa', 'Vodacom'], ['emola', 'e-Mola', 'Movitel']].map(([key, name, op]) => (
                <button type="button" key={key} className={`pay__method ${method === key ? 'is-on' : ''}`} onClick={() => setMethod(key)}>
                  <strong>{name}</strong>
                  <small>{op}</small>
                </button>
              ))}
            </div>
            <label className="field">
              <span>Número de telefone</span>
              <input
                inputMode="tel"
                placeholder={method === 'mpesa' ? '84 123 4567' : '86 123 4567'}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </label>
            {error && <p className="form__error">{error}</p>}
            <button className="btn btn--primary btn--block">Pagar {level.price} MT</button>
            <p className="hint center">Modo demonstração — nenhum valor real é cobrado.</p>
          </form>
        )}
      </div>
    </div>
  )
}

export default function Levels() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [levels, setLevels] = useState([])
  const [paying, setPaying] = useState(null)
  const [payments, setPayments] = useState([])

  useEffect(() => {
    api('/levels').then(setLevels)
    api('/payments').then(setPayments)
  }, [])

  const active = user.has_active_level ? user.level : null

  function paid(updated) {
    setUser(updated)
    setPaying(null)
    navigate('/descobrir')
  }

  return (
    <div className="page">
      <header className="page__head">
        <h1>Escolhe o teu nível</h1>
        <p className="muted">Só vais ver — e ser visto por — pessoas do mesmo nível.</p>
        {active && (
          <div className="notice">
            <Icon name="check" size={18} />
            <span>Estás no nível <strong>{levelName(active)}</strong> · faltam {daysLeft(user.level_expires_at)} dias</span>
          </div>
        )}
      </header>

      <div className="levels">
        {levels.map((l) => {
          const meta = LEVEL_META[l.key]
          const isActive = active === l.key
          return (
            <article key={l.key} className={`level level--${meta.tone} ${isActive ? 'is-active' : ''}`}>
              {l.key === 'fofinhos' && <span className="level__ribbon">Exclusivo</span>}
              <span className="level__glyph">{meta.glyph}</span>
              <h2>{l.name}</h2>
              <p className="level__price">{l.price}<small> MT / 30 dias</small></p>
              <p className="muted level__tagline">{l.tagline}</p>
              <ul className="level__perks">
                {l.perks.map((p) => (
                  <li key={p}><Icon name="check" size={16} /> {p}</li>
                ))}
              </ul>
              <button className={`btn btn--block ${isActive ? 'btn--soft' : 'btn--primary'}`} onClick={() => setPaying(l)}>
                {isActive ? 'Renovar' : active ? 'Mudar para este nível' : 'Escolher'}
              </button>
            </article>
          )
        })}
      </div>

      {active && <p className="hint center">Mudar de nível começa um novo período de 30 dias. As tuas conversas mantêm-se.</p>}

      {payments.length > 0 && (
        <section className="history">
          <h3>Histórico de pagamentos</h3>
          <ul>
            {payments.map((p) => (
              <li key={p.id}>
                <span>{levelName(p.level)}</span>
                <span className="muted">{p.method === 'mpesa' ? 'M-Pesa' : 'e-Mola'} · {shortDate(p.created_at)}</span>
                <strong>{p.amount} MT</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      {paying && <PayModal level={paying} onClose={() => setPaying(null)} onPaid={paid} />}
    </div>
  )
}
