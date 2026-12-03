// Brand-to-generic mapping service.
// MOCK MODE: matches names against the local demo medicine table (services/dataStore).
// Replace `mapMedicines` with a call to a verified medicine database.
import { USE_MOCK, ENDPOINTS, apiFetch } from './config'
import { medicinesDb } from './dataStore'
import { uid } from '../utils'

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const nameIndex = () => {
  const entries = []
  for (const r of medicinesDb.all()) {
    const push = (name, via) => name && entries.push({ name: name.toLowerCase(), via, record: r })
    push(r.brand, 'brand')
    push(r.generic, 'generic')
    ;(r.aliases || []).forEach((a) => push(a, 'alias'))
    if ((r.ingredients || []).length === 1) push(r.ingredients[0], 'generic')
  }
  // Longest names first so "Aluminium hydroxide + Magnesium hydroxide" beats "Magnesium hydroxide".
  return entries.sort((a, b) => b.name.length - a.name.length)
}

/** Find non-overlapping medicine-name mentions in a piece of text. */
export function findMentions(text) {
  const found = []
  const lower = text.toLowerCase()
  for (const e of nameIndex()) {
    const re = new RegExp(`(^|[^a-z])(${escape(e.name)})(?=$|[^a-z])`, 'gi')
    let m
    while ((m = re.exec(lower))) {
      const index = m.index + m[1].length
      const end = index + e.name.length
      if (!found.some((f) => index < f.end && end > f.index)) {
        found.push({ index, end, text: text.slice(index, end), via: e.via, record: e.record })
      }
    }
  }
  return found.sort((a, b) => a.index - b.index)
}

/** Build a medicine object from a mapping result plus extracted prescription fields. */
export function buildMedicine({ originalName, mention, fields = {}, source = 'extracted' }) {
  const r = mention?.record
  const status = !r ? 'unmapped' : mention.via === 'brand' || mention.via === 'alias' ? 'matched' : 'generic-entered'
  return {
    id: uid('med'),
    originalName,
    brand: r && status === 'matched' ? r.brand : null,
    generic: r ? r.generic : null,
    ingredients: r ? r.ingredients : [],
    category: r ? r.category : null,
    strength: fields.strength ?? null,
    unit: fields.unit ?? null,
    dose: fields.dose ?? null,
    frequency: fields.frequency ?? null,
    route: fields.route ?? null,
    duration: fields.duration ?? null,
    instructions: fields.instructions ?? null,
    confidence: fields.confidence ?? null, // only a real extraction service supplies this
    source,
    mapping: {
      status, // matched | generic-entered | unmapped
      dbId: r?.id ?? null,
      matchedBrand: r?.brand ?? null,
      referenceStrength: r ? `${r.strength} ${r.unit}` : null,
      form: r?.form ?? null,
      verification: r ? (r.verification === 'verified' ? 'verified' : 'demo-unverified') : 'requires-verification',
    },
  }
}

/** Re-run mapping for medicines (e.g. after the user edits names in the review step). */
export async function mapMedicines(medicines, { signal } = {}) {
  if (!USE_MOCK) return apiFetch(ENDPOINTS.mapping, { method: 'POST', body: { medicines }, signal })
  return medicines.map((m) => {
    const mention = findMentions(m.originalName)[0]
    const rebuilt = buildMedicine({ originalName: m.originalName, mention, fields: m, source: m.source })
    return { ...rebuilt, id: m.id }
  })
}
