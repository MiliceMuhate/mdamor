import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import Icon from './Icon.jsx'
import LevelBadge from './LevelBadge.jsx'

const LINKS = [
  { to: '/descobrir', label: 'Descobrir', icon: 'compass' },
  { to: '/matches', label: 'Conversas', icon: 'chat' },
  { to: '/niveis', label: 'Níveis', icon: 'gem' },
  { to: '/perfil', label: 'Perfil', icon: 'user' },
]

export default function Nav() {
  const { user } = useAuth()
  return (
    <header className="nav">
      <NavLink to="/descobrir" className="brand">
        <span className="brand__mark"><Icon name="heart" size={18} filled /></span>
        <span className="brand__name">A Magia do Amor</span>
      </NavLink>
      <nav className="nav__links" aria-label="Principal">
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
            <Icon name={l.icon} size={20} />
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="nav__level">
        <LevelBadge level={user?.has_active_level ? user.level : null} small />
      </div>
    </header>
  )
}
