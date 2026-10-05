import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth.jsx'
import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import LevelBadge from '../components/LevelBadge.jsx'
import { daysLeft } from '../levels'

export default function Profile() {
  const { user, setUser, logout } = useAuth()
  const [form, setForm] = useState({
    name: user.name, age: user.age, city: user.city, bio: user.bio, interested_in: user.interested_in,
  })
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target ? e.target.value : e }))

  async function save(e) {
    e.preventDefault()
    setError('')
    setStatus('')
    try {
      const updated = await api('/me', { method: 'PATCH', body: { ...form, age: Number(form.age) } })
      setUser(updated)
      setStatus('Perfil guardado.')
    } catch (err) {
      setError(err.message)
    }
  }

  async function upload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const fd = new FormData()
    fd.append('file', file)
    try {
      setUser(await api('/me/photo', { method: 'POST', form: fd }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="page page--narrow">
      <header className="profile-head card">
        <button className="profile-head__photo" onClick={() => fileRef.current?.click()} aria-label="Mudar foto">
          <Avatar user={user} size={112} />
          <span className="profile-head__cam">{uploading ? <span className="spinner spinner--small" /> : <Icon name="camera" size={18} />}</span>
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload} />
        <div>
          <h1>{user.name}, {user.age}</h1>
          <p className="muted">{user.email}</p>
          <div className="profile-head__level">
            <LevelBadge level={user.has_active_level ? user.level : null} />
            {user.has_active_level ? (
              <small className="muted">{daysLeft(user.level_expires_at)} dias restantes</small>
            ) : (
              <Link to="/niveis" className="btn btn--primary btn--small">Activar nível</Link>
            )}
          </div>
        </div>
      </header>

      <form className="form card" onSubmit={save}>
        <h3 className="section-title">Editar perfil</h3>
        <div className="form__row">
          <label className="field">
            <span>Nome</span>
            <input value={form.name} onChange={set('name')} minLength={2} required />
          </label>
          <label className="field field--narrow">
            <span>Idade</span>
            <input type="number" min={18} max={99} value={form.age} onChange={set('age')} required />
          </label>
        </div>
        <label className="field">
          <span>Cidade</span>
          <input value={form.city} onChange={set('city')} />
        </label>
        <div className="field">
          <span>Quero conhecer</span>
          <div className="choice">
            {[['M', 'Homens'], ['F', 'Mulheres'], ['todos', 'Todos']].map(([v, label]) => (
              <button type="button" key={v} className={`choice__opt ${form.interested_in === v ? 'is-on' : ''}`} onClick={() => set('interested_in')(v)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <label className="field">
          <span>Sobre mim</span>
          <textarea rows={4} maxLength={500} value={form.bio} onChange={set('bio')} />
        </label>
        {error && <p className="form__error">{error}</p>}
        {status && <p className="form__ok"><Icon name="check" size={16} /> {status}</p>}
        <button className="btn btn--primary btn--block">Guardar alterações</button>
      </form>

      <button className="btn btn--ghost btn--block logout" onClick={logout}>
        <Icon name="logout" size={18} /> Terminar sessão
      </button>
    </div>
  )
}
