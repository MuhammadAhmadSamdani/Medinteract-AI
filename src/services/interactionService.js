// Drug interaction lookup.
// MOCK MODE: pairwise lookup against the local demo interaction table. The real
// system must query a verified interaction database — it is the source of evidence;
// the RAG layer only explains retrieved records.
import { USE_MOCK, ENDPOINTS, apiFetch } from './config'
import { interactionsDb } from './dataStore'
import { severityRank } from '../utils/severity'

const norm = (s) => (s || '').trim().toLowerCase()

const ingredientsOf = (m) => (m.ingredients?.length ? m.ingredients : m.generic ? [m.generic] : [])

export const displayName = (m) => m.brand || m.generic || m.originalName

export async function checkInteractions(medicines, { signal } = {}) {
  if (!USE_MOCK) return apiFetch(ENDPOINTS.interactions, { method: 'POST', body: { medicines }, signal })

  const db = interactionsDb.all()
  const pairs = []
  const interactions = []

  for (let i = 0; i < medicines.length; i++) {
    for (let j = i + 1; j < medicines.length; j++) {
      const a = medicines[i]
      const b = medicines[j]
      const ia = ingredientsOf(a)
      const ib = ingredientsOf(b)
      if (!ia.length || !ib.length || a.mapping?.status === 'unmapped' || b.mapping?.status === 'unmapped') {
        pairs.push({ aId: a.id, bId: b.id, status: 'unknown', severity: 'unknown' })
        continue
      }
      const hits = db
        .filter((r) =>
          ia.some((x) => ib.some((y) => (norm(r.a) === norm(x) && norm(r.b) === norm(y)) || (norm(r.a) === norm(y) && norm(r.b) === norm(x)))),
        )
        .sort((p, q) => severityRank(p.severity) - severityRank(q.severity))
      if (!hits.length) {
        pairs.push({ aId: a.id, bId: b.id, status: 'none', severity: 'none' })
        continue
      }
      const r = hits[0]
      const id = `${a.id}~${b.id}`
      pairs.push({ aId: a.id, bId: b.id, status: 'interaction', severity: r.severity, interactionId: id })
      interactions.push({
        ...r,
        recordId: r.id,
        id,
        aId: a.id,
        bId: b.id,
        aName: displayName(a),
        bName: displayName(b),
        aGeneric: a.generic,
        bGeneric: b.generic,
        matchedIngredients: [r.a, r.b],
      })
    }
  }

  interactions.sort((p, q) => severityRank(p.severity) - severityRank(q.severity))
  const count = (s) => interactions.filter((x) => x.severity === s).length
  const summary = {
    medicines: medicines.length,
    pairsChecked: pairs.length,
    interactions: interactions.length,
    high: count('high'),
    moderate: count('moderate'),
    low: count('low'),
    unknown: pairs.filter((p) => p.status === 'unknown').length,
    none: pairs.filter((p) => p.status === 'none').length,
  }
  return { pairs, interactions, summary, source: 'demo-database' }
}
