// Conversation workflow: submit prescription → extraction → user verification →
// interaction check → follow-up questions. UI-agnostic; used by the Workspace page.
import { useCallback, useRef } from 'react'
import { useHistory } from '../context/HistoryContext'
import { runExtraction, runInteractionCheck } from '../services/analysisService'
import { generateResponse } from '../services/ragService'
import { files as fileStore } from '../services/storage'
import { generateTitle } from '../utils/titles'
import { uid } from '../utils'

export const latestCompleteAnalysis = (conv) => {
  const msgs = conv?.messages || []
  for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i].analysis?.status === 'complete') return msgs[i].analysis
  return null
}

export function useAnalysisWorkflow() {
  const history = useHistory()
  const controllers = useRef(new Map())

  const setAnalysis = useCallback(
    (convId, msgId, patch) => history.updateMessage(convId, msgId, (m) => ({ ...m, analysis: { ...m.analysis, ...(typeof patch === 'function' ? patch(m.analysis) : patch) } })),
    [history],
  )

  const retitle = useCallback(
    (convId, medicines, text) =>
      history.update(convId, (c) => (c.titleEdited ? c : { ...c, title: generateTitle(medicines, text) }), { touch: false }),
    [history],
  )

  const extract = useCallback(
    async (convId, msgId, { attachments, text }) => {
      const ctrl = new AbortController()
      controllers.current.set(convId, ctrl)
      try {
        const { ocr, medicines } = await runExtraction({ attachments, text }, (step) => setAnalysis(convId, msgId, { step }), { signal: ctrl.signal })
        setAnalysis(convId, msgId, { status: 'review', step: 6, ocr, medicines })
        retitle(convId, medicines, text)
      } catch (e) {
        setAnalysis(convId, msgId, { status: 'error', error: e.name === 'AbortError' ? 'Analysis stopped.' : e.message || 'The analysis failed.' })
      } finally {
        controllers.current.delete(convId)
      }
    },
    [setAnalysis, retitle],
  )

  /** Start a new prescription analysis in a conversation. */
  const startAnalysis = useCallback(
    async (convId, { text, attachments, fileObjects }) => {
      const userMsg = { id: uid('m'), role: 'user', text, attachments, createdAt: new Date().toISOString() }
      const aMsg = {
        id: uid('m'),
        role: 'assistant',
        kind: 'analysis',
        sourceMessageId: userMsg.id,
        analysis: { status: 'processing', step: 0, createdAt: new Date().toISOString(), demo: true },
      }
      history.update(convId, (c) => ({ ...c, messages: [...c.messages, userMsg, aMsg] }))
      const withBlobs = attachments.map((a, i) => ({ ...a, blob: fileObjects[i] }))
      await extract(convId, aMsg.id, { attachments: withBlobs, text })
    },
    [history, extract],
  )

  const retry = useCallback(
    async (conv, msg) => {
      const src = conv.messages.find((m) => m.id === msg.sourceMessageId)
      if (!src) return
      const attachments = await Promise.all((src.attachments || []).map(async (a) => ({ ...a, blob: await fileStore.get(a.id) })))
      setAnalysis(conv.id, msg.id, { status: 'processing', step: 0, error: null })
      await extract(conv.id, msg.id, { attachments: attachments.filter((a) => a.blob), text: src.text })
    },
    [extract, setAnalysis],
  )

  const confirmMedicines = useCallback(
    async (convId, msgId, medicines) => {
      setAnalysis(convId, msgId, { status: 'checking', step: 6, medicines })
      const ctrl = new AbortController()
      controllers.current.set(convId, ctrl)
      try {
        const out = await runInteractionCheck(medicines, (step) => setAnalysis(convId, msgId, { step }), { signal: ctrl.signal })
        setAnalysis(convId, msgId, { status: 'complete', medicines: out.medicines, result: out.result, completedAt: new Date().toISOString() })
        retitle(convId, out.medicines, '')
      } catch (e) {
        setAnalysis(convId, msgId, { status: 'review', error: e.name === 'AbortError' ? null : e.message })
      } finally {
        controllers.current.delete(convId)
      }
    },
    [setAnalysis, retitle],
  )

  const editMedicines = useCallback((convId, msgId) => setAnalysis(convId, msgId, { status: 'review' }), [setAnalysis])

  const ask = useCallback(
    async (conv, question, { view, variant = 0, replaceId } = {}) => {
      const analysis = latestCompleteAnalysis(conv)
      if (!replaceId) {
        history.update(conv.id, (c) => ({ ...c, messages: [...c.messages, { id: uid('m'), role: 'user', text: question, attachments: [], createdAt: new Date().toISOString() }] }))
      }
      const res = await generateResponse({ question, analysis, view, variant })
      const msg = { id: replaceId || uid('m'), role: 'assistant', kind: 'text', question, variant, createdAt: new Date().toISOString(), ...res }
      history.update(conv.id, (c) => ({
        ...c,
        messages: replaceId ? c.messages.map((m) => (m.id === replaceId ? msg : m)) : [...c.messages, msg],
      }))
    },
    [history],
  )

  const stop = useCallback((convId) => controllers.current.get(convId)?.abort(), [])
  const isRunning = (conv) => conv?.messages.some((m) => ['processing', 'checking'].includes(m.analysis?.status))

  return { startAnalysis, retry, confirmMedicines, editMedicines, ask, stop, isRunning }
}
