// Central API configuration. Every service checks `USE_MOCK` and, when false,
// calls the endpoint configured here. See .env.example.
// `import.meta.env` is undefined when these modules run in the Node backend (server/), which
// therefore always uses the local demo implementations.
const env = import.meta.env || {}

export const USE_MOCK = env.VITE_USE_MOCK_SERVICES !== 'false'

// True when the endpoints point at the bundled demo backend (`npm run full`). That backend runs
// the same mock services on the server, so the UI keeps its demo / simulated labels.
export const DEMO_BACKEND = !USE_MOCK && env.VITE_DEMO_BACKEND === 'true'

export const ENDPOINTS = {
  base: env.VITE_API_BASE_URL || '',
  ocr: env.VITE_OCR_API_URL || '',
  parser: env.VITE_PRESCRIPTION_PARSER_API_URL || '',
  mapping: env.VITE_MEDICINE_MAPPING_API_URL || '',
  interactions: env.VITE_INTERACTION_API_URL || '',
  rag: env.VITE_RAG_API_URL || '',
  inference: env.VITE_MODEL_INFERENCE_API_URL || '',
  datasets: env.VITE_DATASET_API_URL || '',
  training: env.VITE_TRAINING_API_URL || '',
}

export class ServiceNotConfiguredError extends Error {
  constructor(service) {
    super(`${service} endpoint is not configured. Set it in .env.local or enable mock services.`)
    this.name = 'ServiceNotConfiguredError'
  }
}

export async function apiFetch(url, { method = 'GET', body, signal, headers = {} } = {}) {
  if (!url) throw new ServiceNotConfiguredError('API')
  const isForm = body instanceof FormData
  const res = await fetch(url, {
    method,
    signal,
    headers: isForm ? headers : { 'Content-Type': 'application/json', ...headers },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}
