// Local demo "database" for medicines, interactions and admin records.
// Admin edits are stored in LocalStorage and used by the mock analysis services.
import { local } from './storage'
import { SEED_MEDICINES } from '../data/sampleMedicines'
import { SEED_INTERACTIONS } from '../data/sampleInteractions'
import { SEED_DATASETS, SEED_MODELS, SEED_ACTIVITY } from '../data/adminSeed'
import { uid } from '../utils'

const collection = (key, seed) => ({
  all: () => local.get(key, seed),
  save: (items) => {
    local.set(key, items)
    window.dispatchEvent(new CustomEvent('medinteract:data', { detail: key }))
    return items
  },
  upsert(item) {
    const items = this.all()
    const exists = items.some((x) => x.id === item.id)
    const next = exists ? items.map((x) => (x.id === item.id ? { ...x, ...item } : x)) : [{ ...item, id: item.id || uid(key) }, ...items]
    return this.save(next)
  },
  remove(id) {
    return this.save(this.all().filter((x) => x.id !== id))
  },
  reset() {
    local.remove(key)
    window.dispatchEvent(new CustomEvent('medinteract:data', { detail: key }))
  },
})

export const medicinesDb = collection('db.medicines', SEED_MEDICINES)
export const interactionsDb = collection('db.interactions', SEED_INTERACTIONS)
export const datasetsDb = collection('admin.datasets', SEED_DATASETS)
export const modelsDb = collection('admin.models', SEED_MODELS)
export const activityDb = collection('admin.activity', SEED_ACTIVITY)

export const logActivity = (text) => {
  const items = activityDb.all()
  activityDb.save([{ id: uid('act'), at: new Date().toISOString(), text }, ...items].slice(0, 50))
}

export const resetDemoData = () => {
  ;[medicinesDb, interactionsDb, datasetsDb, modelsDb, activityDb].forEach((c) => c.reset())
}
