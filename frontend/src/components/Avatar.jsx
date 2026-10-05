const TINTS = [
  ['#ead7cf', '#c9a59b'],
  ['#dfe3d6', '#a9b39c'],
  ['#ece2d0', '#c7b28e'],
  ['#e3dbe6', '#ad9fb5'],
  ['#d9e2e3', '#9cb0b2'],
]

export default function Avatar({ user, size = 48, className = '' }) {
  const [from, to] = TINTS[(user?.id ?? 0) % TINTS.length]
  const style = { width: size, height: size, fontSize: size * 0.4 }
  if (user?.photo) {
    return <img className={`avatar ${className}`} style={style} src={user.photo} alt={user.name} />
  }
  return (
    <div
      className={`avatar avatar--initials ${className}`}
      style={{ ...style, background: `linear-gradient(145deg, ${from}, ${to})` }}
      aria-label={user?.name}
    >
      {user?.name?.[0]?.toUpperCase() ?? '?'}
    </div>
  )
}

export function Portrait({ user }) {
  const [from, to] = TINTS[(user?.id ?? 0) % TINTS.length]
  if (user?.photo) return <img className="portrait" src={user.photo} alt={user.name} draggable="false" />
  return (
    <div className="portrait portrait--initials" style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}>
      <span>{user?.name?.[0]?.toUpperCase()}</span>
    </div>
  )
}
