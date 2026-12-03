export function generateTitle(medicines = [], fallbackText = '') {
  const names = [...new Set(medicines.map((m) => m.brand || m.generic || m.originalName).filter(Boolean))]
  if (names.length === 0) {
    const t = fallbackText.trim().replace(/\s+/g, ' ')
    return t ? (t.length > 40 ? t.slice(0, 40) + '…' : t) : 'Prescription analysis'
  }
  if (names.length <= 3) return names.join(', ')
  return `${names.slice(0, 3).join(', ')} +${names.length - 3}`
}
