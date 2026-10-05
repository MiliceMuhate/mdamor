import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth">
      <Link to="/" className="brand auth__brand">
        <span className="brand__mark"><Icon name="heart" size={18} filled /></span>
        <span className="brand__name">A Magia do Amor</span>
      </Link>
      <div className="card auth__card">
        <h1 className="auth__title">{title}</h1>
        <p className="muted auth__subtitle">{subtitle}</p>
        {children}
      </div>
    </div>
  )
}
