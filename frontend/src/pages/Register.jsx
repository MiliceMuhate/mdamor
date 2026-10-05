import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import AuthLayout from './AuthLayout.jsx'

function Choice({ value, onChange, options }) {
  return (
    <div className="choice">
      {options.map(([v, label]) => (
        <button type="button" key={v} className={`choice__opt ${value === v ? 'is-on' : ''}`} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', age: '', gender: 'F', interested_in: 'M', city: 'Maputo', bio: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }))

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await register({ ...form, age: Number(form.age) })
      navigate('/niveis', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Cria o teu perfil" subtitle="Leva só um minuto. A magia trata do resto.">
      <form className="form" onSubmit={submit}>
        <div className="form__row">
          <label className="field">
            <span>Nome</span>
            <input value={form.name} onChange={set('name')} required minLength={2} autoComplete="given-name" />
          </label>
          <label className="field field--narrow">
            <span>Idade</span>
            <input type="number" min={18} max={99} value={form.age} onChange={set('age')} required />
          </label>
        </div>
        <label className="field">
          <span>Email</span>
          <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
        </label>
        <label className="field">
          <span>Palavra-passe</span>
          <input type="password" value={form.password} onChange={set('password')} required minLength={6} autoComplete="new-password" />
        </label>
        <div className="field">
          <span>Eu sou</span>
          <Choice value={form.gender} onChange={set('gender')} options={[['F', 'Mulher'], ['M', 'Homem']]} />
        </div>
        <div className="field">
          <span>Quero conhecer</span>
          <Choice value={form.interested_in} onChange={set('interested_in')} options={[['M', 'Homens'], ['F', 'Mulheres'], ['todos', 'Todos']]} />
        </div>
        <label className="field">
          <span>Cidade</span>
          <input value={form.city} onChange={set('city')} />
        </label>
        <label className="field">
          <span>Sobre mim <small className="muted">(opcional)</small></span>
          <textarea rows={3} maxLength={500} value={form.bio} onChange={set('bio')} placeholder="Gosto de matapa, marrabenta e pores-do-sol…" />
        </label>
        {error && <p className="form__error">{error}</p>}
        <button className="btn btn--primary btn--block" disabled={busy}>{busy ? 'A criar…' : 'Criar conta'}</button>
        <p className="muted center">Já tens conta? <Link to="/entrar">Entrar</Link></p>
      </form>
    </AuthLayout>
  )
}
