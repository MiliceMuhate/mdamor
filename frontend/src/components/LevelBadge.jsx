import { LEVEL_META } from '../levels'

export default function LevelBadge({ level, small = false }) {
  const meta = LEVEL_META[level]
  if (!meta) return <span className="badge badge--none">Sem nível</span>
  return (
    <span className={`badge badge--${meta.tone} ${small ? 'badge--small' : ''}`}>
      <span aria-hidden="true">{meta.glyph}</span> {meta.name}
    </span>
  )
}
