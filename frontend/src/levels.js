// Metadados visuais dos níveis (preços e regras vêm da API).
export const LEVEL_META = {
  povao: { name: 'Povão', tone: 'sage', glyph: '✿' },
  aguenta: { name: 'Que se Aguenta', tone: 'sand', glyph: '❀' },
  fofinhos: { name: 'Fofinhos', tone: 'rose', glyph: '✧' },
}

export const levelName = (key) => LEVEL_META[key]?.name ?? 'Sem nível'

export function daysLeft(expiresAt) {
  if (!expiresAt) return 0
  const ms = new Date(expiresAt + (expiresAt.endsWith('Z') ? '' : 'Z')) - new Date()
  return Math.max(0, Math.ceil(ms / 86400000))
}
