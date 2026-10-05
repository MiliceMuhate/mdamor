import { useRef, useState } from 'react'
import { Portrait } from './Avatar.jsx'
import Icon from './Icon.jsx'

const THRESHOLD = 110

export default function SwipeCard({ person, depth, exitDir, onSwipe }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false })
  const start = useRef(null)
  const isTop = depth === 0

  function down(e) {
    if (!isTop || exitDir) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { x: e.clientX, y: e.clientY }
    setDrag({ x: 0, y: 0, active: true })
  }

  function move(e) {
    if (!start.current) return
    setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, active: true })
  }

  function up() {
    if (!start.current) return
    start.current = null
    if (Math.abs(drag.x) > THRESHOLD) onSwipe(drag.x > 0)
    else setDrag({ x: 0, y: 0, active: false })
  }

  let transform
  let transition = drag.active ? 'none' : 'transform .35s cubic-bezier(.2,.8,.2,1), opacity .35s'
  if (exitDir) {
    const dir = exitDir === 'like' ? 1 : -1
    transform = `translate(${dir * 640}px, ${drag.y - 40}px) rotate(${dir * 24}deg)`
    transition = 'transform .4s ease-in, opacity .4s ease-in'
  } else if (isTop) {
    transform = `translate(${drag.x}px, ${drag.y * 0.4}px) rotate(${drag.x / 18}deg)`
  } else {
    transform = `translateY(${depth * 12}px) scale(${1 - depth * 0.04})`
  }

  const likeOpacity = exitDir === 'like' ? 1 : Math.max(0, Math.min(1, drag.x / THRESHOLD))
  const nopeOpacity = exitDir === 'pass' ? 1 : Math.max(0, Math.min(1, -drag.x / THRESHOLD))

  return (
    <article
      className={`swipe-card ${isTop ? 'is-top' : ''}`}
      style={{ transform, transition, zIndex: 10 - depth, opacity: exitDir ? 0 : 1 }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <Portrait user={person} />
      <span className="stamp stamp--like" style={{ opacity: likeOpacity }}>Gosto</span>
      <span className="stamp stamp--nope" style={{ opacity: nopeOpacity }}>Passo</span>
      <div className="swipe-card__info">
        <h2>{person.name}, <span>{person.age}</span></h2>
        <p className="swipe-card__city"><Icon name="pin" size={15} /> {person.city}</p>
        {person.bio && <p className="swipe-card__bio">{person.bio}</p>}
      </div>
    </article>
  )
}
