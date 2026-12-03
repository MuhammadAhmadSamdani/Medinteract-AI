// Browser storage helpers. LocalStorage holds settings and demo history metadata;
// IndexedDB holds uploaded file blobs. Neither is encrypted — demo use only.
import { createStore, get, set, del, clear, keys } from 'idb-keyval'
import { STORAGE_PREFIX } from '../config/branding'

export const local = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
    } catch {
      /* quota exceeded or private mode — ignore for demo */
    }
  },
  remove(key) {
    localStorage.removeItem(STORAGE_PREFIX + key)
  },
  clearAll() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  },
}

let fileStore
const store = () => (fileStore ??= createStore('medinteract-files', 'files'))

// In-memory cache. Temporary-analysis files live ONLY here and vanish on refresh.
const memory = new Map()

export const files = {
  async save(id, blob, { persist = true } = {}) {
    memory.set(id, blob)
    if (persist) {
      try {
        await set(id, blob, store())
      } catch {
        /* IndexedDB unavailable — keep in memory only */
      }
    }
  },
  async get(id) {
    if (memory.has(id)) return memory.get(id)
    try {
      const blob = await get(id, store())
      if (blob) memory.set(id, blob)
      return blob || null
    } catch {
      return null
    }
  },
  async remove(id) {
    memory.delete(id)
    try {
      await del(id, store())
    } catch {
      /* ignore */
    }
  },
  async removeMany(ids) {
    await Promise.all(ids.map((id) => files.remove(id)))
  },
  async clearAll() {
    memory.clear()
    try {
      await clear(store())
    } catch {
      /* ignore */
    }
  },
  async count() {
    try {
      return (await keys(store())).length
    } catch {
      return 0
    }
  },
}
