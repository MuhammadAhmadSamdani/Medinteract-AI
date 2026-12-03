// Conversation history. Saved conversations persist to LocalStorage (metadata)
// and IndexedDB (file blobs). Temporary conversations live in memory ONLY.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { local, files } from '../services/storage'
import { uid } from '../utils'
import { resolveType, isImage } from '../utils/files'

const HistoryContext = createContext(null)

const loadSaved = () =>
  local.get('history', []).map((c) => ({
    ...c,
    messages: c.messages.map((m) =>
      m.analysis && ['processing', 'checking'].includes(m.analysis.status) ? { ...m, analysis: { ...m.analysis, status: 'interrupted' } } : m,
    ),
  }))

export function HistoryProvider({ children }) {
  const [saved, setSaved] = useState(loadSaved)
  const [temporary, setTemporary] = useState([]) // never persisted
  const savedRef = useRef(saved)
  savedRef.current = saved

  useEffect(() => {
    local.set('history', saved)
  }, [saved])

  const isTemp = (id) => id?.startsWith('tmp_')

  const create = useCallback(({ temporary: temp = false, view = 'patient', title = 'New analysis' } = {}) => {
    const now = new Date().toISOString()
    const conv = { id: uid(temp ? 'tmp' : 'c'), title, createdAt: now, updatedAt: now, pinned: false, temporary: temp, view, messages: [] }
    ;(temp ? setTemporary : setSaved)((list) => [conv, ...list])
    return conv
  }, [])

  const update = useCallback((id, fn, { touch = true } = {}) => {
    const apply = (list) =>
      list.map((c) => (c.id === id ? { ...fn(c), ...(touch ? { updatedAt: new Date().toISOString() } : {}) } : c))
    ;(isTemp(id) ? setTemporary : setSaved)(apply)
  }, [])

  const updateMessage = useCallback(
    (convId, msgId, fn) => update(convId, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === msgId ? fn(m) : m)) })),
    [update],
  )

  const remove = useCallback(async (id) => {
    const list = isTemp(id) ? [] : savedRef.current
    const conv = list.find((c) => c.id === id)
    ;(isTemp(id) ? setTemporary : setSaved)((l) => l.filter((c) => c.id !== id))
    const ids = conv?.messages.flatMap((m) => (m.attachments || []).map((a) => a.id)) || []
    await files.removeMany(ids)
  }, [])

  const clearAll = useCallback(async () => {
    setSaved([])
    await files.clearAll()
  }, [])

  /** Store files and return attachment metadata. Temporary files stay in memory only. */
  const storeAttachments = useCallback(async (fileList, { temporary: temp }) => {
    return Promise.all(
      fileList.map(async (f) => {
        const id = uid('att')
        const type = resolveType(f)
        await files.save(id, f, { persist: !temp })
        return { id, name: f.name, size: f.size, type, kind: isImage(type) ? 'image' : 'document' }
      }),
    )
  }, [])

  const value = useMemo(
    () => ({
      conversations: saved,
      temporaryConversations: temporary,
      get: (id) => (isTemp(id) ? temporary : saved).find((c) => c.id === id),
      create,
      update,
      updateMessage,
      rename: (id, title) => update(id, (c) => ({ ...c, title, titleEdited: true }), { touch: false }),
      togglePin: (id) => update(id, (c) => ({ ...c, pinned: !c.pinned }), { touch: false }),
      remove,
      clearAll,
      clearTemporary: () => setTemporary([]),
      storeAttachments,
    }),
    [saved, temporary, create, update, updateMessage, remove, clearAll, storeAttachments],
  )
  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
}

export const useHistory = () => useContext(HistoryContext)
