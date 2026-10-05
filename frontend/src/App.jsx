import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth.jsx'
import Nav from './components/Nav.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Levels from './pages/Levels.jsx'
import Discover from './pages/Discover.jsx'
import Matches from './pages/Matches.jsx'
import Chat from './pages/Chat.jsx'
import Profile from './pages/Profile.jsx'

function Private({ children, needsLevel = false }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <div className="page-loading"><span className="spinner" /></div>
  if (!user) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />
  if (needsLevel && !user.has_active_level) return <Navigate to="/niveis" replace />
  return children
}

function PublicOnly({ children }) {
  const { user, ready } = useAuth()
  if (!ready) return null
  if (user) return <Navigate to={user.has_active_level ? '/descobrir' : '/niveis'} replace />
  return children
}

export default function App() {
  const { user } = useAuth()
  return (
    <div className={user ? 'shell shell--app' : 'shell'}>
      {user && <Nav />}
      <main className="main">
        <Routes>
          <Route path="/" element={<PublicOnly><Landing /></PublicOnly>} />
          <Route path="/entrar" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/registar" element={<PublicOnly><Register /></PublicOnly>} />
          <Route path="/niveis" element={<Private><Levels /></Private>} />
          <Route path="/descobrir" element={<Private needsLevel><Discover /></Private>} />
          <Route path="/matches" element={<Private><Matches /></Private>} />
          <Route path="/matches/:id" element={<Private><Chat /></Private>} />
          <Route path="/perfil" element={<Private><Profile /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
