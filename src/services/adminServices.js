// Dataset management, model management, model inference and training services.
// The browser NEVER executes or deserialises uploaded model files — only metadata is kept.
// Training and deployment require a separate backend (ENDPOINTS.training / ENDPOINTS.inference).
import { USE_MOCK, ENDPOINTS, apiFetch, ServiceNotConfiguredError } from './config'
import { datasetsDb, modelsDb, logActivity } from './dataStore'
import { files } from './storage'
import { uid } from '../utils'
import { extOf } from '../utils/files'

export const DATASET_EXTS = ['csv', 'json', 'jsonl', 'txt', 'xlsx', 'zip']
export const MODEL_EXTS = ['pt', 'pth', 'onnx', 'h5', 'keras', 'safetensors', 'pkl', 'zip']
const PREVIEWABLE = ['csv', 'json', 'jsonl', 'txt']
const MAX_DATASET = 50 * 1024 * 1024

export const datasetService = {
  list: () => datasetsDb.all(),
  async upload(file, { category, version }) {
    const ext = extOf(file.name)
    if (!DATASET_EXTS.includes(ext)) throw new Error(`Unsupported dataset format “.${ext}”. Use ${DATASET_EXTS.join(', ').toUpperCase()}.`)
    if (file.size > MAX_DATASET) throw new Error('Datasets larger than 50 MB must be uploaded through the backend.')
    if (!USE_MOCK && ENDPOINTS.datasets) {
      const form = new FormData()
      form.append('file', file)
      return apiFetch(ENDPOINTS.datasets, { method: 'POST', body: form })
    }
    let validation = 'pending'
    let rows = null
    if (PREVIEWABLE.includes(ext)) {
      const text = await file.text()
      if (ext === 'json') {
        try {
          JSON.parse(text)
          validation = 'valid'
        } catch {
          validation = 'invalid'
        }
      } else {
        rows = text.split('\n').filter(Boolean).length
        validation = rows > 0 ? 'valid' : 'invalid'
      }
    }
    const id = uid('ds')
    const canPreview = PREVIEWABLE.includes(ext) && file.size < 5 * 1024 * 1024
    if (canPreview) await files.save(id, file)
    const rec = {
      id,
      name: file.name.replace(/\.[^.]+$/, ''),
      fileType: ext.toUpperCase(),
      size: file.size,
      uploadedAt: new Date().toISOString(),
      category,
      validation,
      version: version || '1.0',
      hasFile: canPreview,
      rows,
    }
    datasetsDb.upsert(rec)
    logActivity(`Dataset “${rec.name}” uploaded (${rec.fileType}) — stored locally for demo`)
    return rec
  },
  async preview(id, maxLines = 20) {
    const blob = await files.get(id)
    if (!blob) return null
    const text = await blob.text()
    return text.split('\n').slice(0, maxLines).join('\n')
  },
  rename(id, name) {
    datasetsDb.upsert({ id, name })
    logActivity(`Dataset renamed to “${name}”`)
  },
  async remove(id) {
    const rec = datasetsDb.all().find((d) => d.id === id)
    datasetsDb.remove(id)
    await files.remove(id)
    logActivity(`Dataset “${rec?.name}” deleted`)
  },
}

export const modelService = {
  list: () => modelsDb.all(),
  /** Registers model METADATA only. The file itself is not read, parsed or executed. */
  async register(file, { name, type, version, description }) {
    const ext = extOf(file.name)
    if (!MODEL_EXTS.includes(ext)) throw new Error(`Unsupported model file “.${ext}”. Allowed: ${MODEL_EXTS.map((e) => '.' + e).join(', ')}`)
    const rec = {
      id: uid('mdl'),
      name: name || file.name.replace(/\.[^.]+$/, ''),
      type,
      version: version || '0.1.0',
      uploadedAt: new Date().toISOString(),
      size: file.size,
      ext: '.' + ext,
      description: description || '',
      validation: 'metadata-only',
      deployment: 'inactive',
      endpoint: '',
    }
    modelsDb.upsert(rec)
    logActivity(`Model “${rec.name}” registered (metadata only, file not executed)`)
    return rec
  },
  select(id) {
    modelsDb.save(modelsDb.all().map((m) => ({ ...m, deployment: m.id === id ? 'selected' : m.deployment === 'selected' ? 'inactive' : m.deployment })))
    logActivity(`Model “${modelsDb.all().find((m) => m.id === id)?.name}” selected for future deployment`)
  },
  deactivate(id) {
    modelsDb.upsert({ id, deployment: 'inactive' })
    logActivity(`Model deactivated`)
  },
  setEndpoint(id, endpoint) {
    modelsDb.upsert({ id, endpoint })
    logActivity(`Inference endpoint configured for model`)
  },
  remove(id) {
    const rec = modelsDb.all().find((m) => m.id === id)
    modelsDb.remove(id)
    logActivity(`Model “${rec?.name}” deleted`)
  },
}

export const modelInferenceService = {
  async infer(modelId, payload) {
    if (USE_MOCK || !ENDPOINTS.inference) throw new ServiceNotConfiguredError('Model inference')
    return apiFetch(ENDPOINTS.inference, { method: 'POST', body: { modelId, payload } })
  },
}

/** Simulated training run. Emits fake metrics — clearly labelled in the UI. */
export function simulateTraining({ epochs }, onTick) {
  let epoch = 0
  let cancelled = false
  const timer = setInterval(() => {
    if (cancelled) return
    epoch++
    const t = epoch / epochs
    const noise = () => (Math.random() - 0.5) * 0.04
    onTick({
      epoch,
      trainLoss: +(1.6 * Math.exp(-3 * t) + 0.12 + noise()).toFixed(4),
      valLoss: +(1.7 * Math.exp(-2.6 * t) + 0.18 + noise()).toFixed(4),
      accuracy: +Math.min(0.97, 0.42 + 0.5 * (1 - Math.exp(-3 * t)) + noise()).toFixed(4),
      done: epoch >= epochs,
    })
    if (epoch >= epochs) clearInterval(timer)
  }, 700)
  return () => {
    cancelled = true
    clearInterval(timer)
  }
}

export const historySyncService = {
  /** Placeholder for future server-side history sync. No data leaves the browser in demo mode. */
  async sync() {
    if (USE_MOCK || !ENDPOINTS.base) return { synced: false, reason: 'Backend sync not configured (demo mode).' }
    return apiFetch(`${ENDPOINTS.base}/history/sync`, { method: 'POST' })
  },
}
