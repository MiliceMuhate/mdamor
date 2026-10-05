const parse = (iso) => new Date(iso + (iso.endsWith('Z') ? '' : 'Z'))

export function timeAgo(iso) {
  if (!iso) return ''
  const d = parse(iso)
  const mins = Math.round((Date.now() - d) / 60000)
  if (mins < 1) return 'agora'
  if (mins < 60) return `${mins} min`
  const h = Math.round(mins / 60)
  if (h < 24) return `${h} h`
  return d.toLocaleDateString('pt-MZ', { day: 'numeric', month: 'short' })
}

export const clock = (iso) => parse(iso).toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' })

export const shortDate = (iso) => parse(iso).toLocaleDateString('pt-MZ')
