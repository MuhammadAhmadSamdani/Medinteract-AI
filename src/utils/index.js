export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export const cn = (...args) => args.flat().filter(Boolean).join(' ')

export const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

export const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let v = bytes / 1024
  let i = 0
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i++
  }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`
}

export const formatDate = (iso, opts = { dateStyle: 'medium' }) => {
  try {
    return new Intl.DateTimeFormat(undefined, opts).format(new Date(iso))
  } catch {
    return '—'
  }
}

export const formatDateTime = (iso) => formatDate(iso, { dateStyle: 'medium', timeStyle: 'short' })

const startOfDay = (d) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x.getTime()
}

export const HISTORY_GROUPS = ['Today', 'Yesterday', 'Previous 7 Days', 'Previous 30 Days', 'Older']

export const historyGroupFor = (iso) => {
  const today = startOfDay(Date.now())
  const day = startOfDay(iso)
  const diff = Math.round((today - day) / 86400000)
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff <= 7) return 'Previous 7 Days'
  if (diff <= 30) return 'Previous 30 Days'
  return 'Older'
}

export const display = (v, fallback = 'Not identified') =>
  v === null || v === undefined || String(v).trim() === '' ? fallback : v

export const isMissing = (v) => v === null || v === undefined || String(v).trim() === ''

export const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase())

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
