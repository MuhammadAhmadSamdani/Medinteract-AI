// MedInteract AI — local demo backend.
//
// Runs the SAME demo services as the browser (src/services) on a local Node server, so the
// frontend can be exercised against real HTTP endpoints (`npm run full`). It is NOT a clinical
// system: OCR is still mocked (only .txt files are read), interactions come from the sample
// database, and chat answers are templates.
//
// Privacy: it listens on 127.0.0.1 only, keeps nothing on disk or in memory between requests,
// never sends data to external services, and logs only method / path / status / time —
// never prescription contents.
import http from 'node:http'
import { Readable } from 'node:stream'
import { extractText } from '../src/services/ocrService.js'
import { parsePrescription } from '../src/services/prescriptionParser.js'
import { mapMedicines } from '../src/services/medicineMappingService.js'
import { checkInteractions } from '../src/services/interactionService.js'
import { generateResponse } from '../src/services/ragService.js'
import { MAX_FILE_SIZE, MAX_ATTACHMENTS } from '../src/utils/files.js'

const PORT = Number(process.env.BACKEND_PORT || 4000)
const HOST = '127.0.0.1'
const MAX_JSON = 2 * 1024 * 1024
const MAX_UPLOAD = MAX_FILE_SIZE * MAX_ATTACHMENTS + 1024 * 1024

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const send = (res, status, data) => {
  const body = JSON.stringify(data)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(body)
}

async function readBody(req, limit) {
  const declared = Number(req.headers['content-length'] || 0)
  if (declared > limit) throw new HttpError(413, 'Request body too large.')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw new HttpError(413, 'Request body too large.')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function readJson(req) {
  const raw = await readBody(req, MAX_JSON)
  try {
    return JSON.parse(raw.toString('utf8') || '{}')
  } catch {
    throw new HttpError(400, 'Invalid JSON body.')
  }
}

async function readForm(req) {
  const buf = await readBody(req, MAX_UPLOAD)
  try {
    return await new Request('http://local/', { method: 'POST', headers: { 'content-type': req.headers['content-type'] || '' }, body: Readable.from([buf]), duplex: 'half' }).formData()
  } catch {
    throw new HttpError(400, 'Invalid multipart form data.')
  }
}

const routes = {
  'GET /api/health': async () => ({ status: 'ok', service: 'medinteract-demo-backend', mock: true, time: new Date().toISOString() }),

  'POST /api/ocr': async (req) => {
    const form = await readForm(req)
    const list = form.getAll('files').filter((f) => typeof f === 'object')
    if (!list.length) throw new HttpError(400, 'No files received.')
    if (list.length > MAX_ATTACHMENTS) throw new HttpError(400, `At most ${MAX_ATTACHMENTS} files per request.`)
    const attachments = list.map((f) => {
      if (f.size > MAX_FILE_SIZE) throw new HttpError(413, `${f.name} is larger than the upload limit.`)
      const type = (f.type || '').split(';')[0] || (/\.txt$/i.test(f.name) ? 'text/plain' : '')
      return { name: f.name, type, size: f.size, blob: f }
    })
    const result = await extractText(attachments)
    // The shared module describes browser-side reading; say where it actually happened.
    result.sources = result.sources.map((src) =>
      src.method === 'plain-text' ? { ...src, note: 'Text file read directly by the local demo backend (no OCR needed).' } : src,
    )
    return result
  },

  'POST /api/parse': async (req) => {
    const { text } = await readJson(req)
    if (typeof text !== 'string') throw new HttpError(400, '"text" must be a string.')
    return { medicines: await parsePrescription(text) }
  },

  'POST /api/mapping': async (req) => {
    const { medicines } = await readJson(req)
    if (!Array.isArray(medicines)) throw new HttpError(400, '"medicines" must be an array.')
    return mapMedicines(medicines)
  },

  'POST /api/interactions': async (req) => {
    const { medicines } = await readJson(req)
    if (!Array.isArray(medicines)) throw new HttpError(400, '"medicines" must be an array.')
    return checkInteractions(medicines)
  },

  'POST /api/rag': async (req) => {
    const { question, analysis, view } = await readJson(req)
    if (typeof question !== 'string' || !question.trim()) throw new HttpError(400, '"question" is required.')
    return generateResponse({ question, analysis, view: view === 'doctor' ? 'doctor' : 'patient' })
  },

  'POST /api/history/sync': async () => ({
    synced: false,
    reason: 'The demo backend does not store prescription history. History stays in this browser.',
  }),
}

const server = http.createServer(async (req, res) => {
  const started = Date.now()
  const path = new URL(req.url, 'http://local').pathname
  const handler = routes[`${req.method} ${path}`]
  let status = 200
  try {
    if (!handler) throw new HttpError(404, `No route for ${req.method} ${path}`)
    send(res, 200, await handler(req))
  } catch (err) {
    status = err.status || 500
    send(res, status, { error: status === 500 ? 'Internal server error.' : err.message })
    if (status === 500) console.error(`${req.method} ${path} failed: ${err.name}`)
  } finally {
    console.log(`${req.method} ${path} ${status} ${Date.now() - started}ms`)
  }
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`Port ${PORT} is already in use. Set BACKEND_PORT to another port.`)
  else console.error(`${err.message}`)
  process.exit(1)
})

server.listen(PORT, HOST, () => {
  console.log(`MedInteract demo backend on http://${HOST}:${PORT}  (mock services, sample data only)`)
})
