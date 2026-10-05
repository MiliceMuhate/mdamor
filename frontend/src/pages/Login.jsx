import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import AuthLayout from './AuthLayout.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await login(email, password)
      navigate(location.state?.from || (user.has_active_level ? '/descobrir' : '/niveis'), { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Bem-vindo de volta" subtitle="A magia estava à tua espera.">
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label className="field">
          <span>Palavra-passe</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        {error && <p className="form__error">{error}</p>}
        <button className="btn btn--primary btn--block" disabled={busy}>{busy ? 'A entrar…' : 'Entrar'}</button>
        <p className="muted center">Ainda não tens conta? <Link to="/registar">Regista-te</Link></p>
        <p className="hint center">Demo: <code>povao@demo.mz</code> · <code>aguenta@demo.mz</code> · <code>fofinhos@demo.mz</code> — palavra-passe <code>magia123</code></p>
      </form>
    </AuthLayout>
  )
}
