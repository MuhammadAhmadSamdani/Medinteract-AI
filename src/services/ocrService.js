// OCR service.
// MOCK MODE: no OCR runs. Plain-text files are read directly; generated sample
// prescriptions map to their known fictional text; any other image/PDF/DOCX is
// NOT read — a fictional sample text is substituted and clearly labelled as such.
import { USE_MOCK, ENDPOINTS, apiFetch } from './config'
import { SAMPLE_PRESCRIPTIONS, sampleText, findSampleById } from '../data/samplePrescriptions'

const SAMPLE_FILE_RE = /^medinteract-(sample-[a-d])/

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/**
 * @param {{name:string,type:string,size:number,blob:Blob}[]} attachments
 * @returns {Promise<{text:string, sources:{name:string, method:'plain-text'|'sample-known'|'mock-substituted'|'ocr', note:string}[]}>}
 */
export async function extractText(attachments, { signal } = {}) {
  if (!USE_MOCK) {
    const form = new FormData()
    attachments.forEach((a) => form.append('files', a.blob, a.name))
    return apiFetch(ENDPOINTS.ocr, { method: 'POST', body: form, signal })
  }

  const parts = []
  const sources = []
  for (const a of attachments) {
    if (a.type === 'text/plain' && a.blob) {
      parts.push(await a.blob.text())
      sources.push({ name: a.name, method: 'plain-text', note: 'Text file read directly in the browser.' })
      continue
    }
    const known = a.name.match(SAMPLE_FILE_RE)
    if (known && findSampleById(known[1])) {
      parts.push(sampleText(findSampleById(known[1])))
      sources.push({
        name: a.name,
        method: 'sample-known',
        note: 'Generated fictional sample — its known text was used. No OCR was performed.',
      })
      continue
    }
    const sample = SAMPLE_PRESCRIPTIONS[hash(a.name + a.size) % SAMPLE_PRESCRIPTIONS.length]
    parts.push(sampleText(sample))
    sources.push({
      name: a.name,
      method: 'mock-substituted',
      note: `Mock OCR: this file was not read. The fictional “${sample.label}” sample text was substituted for demonstration.`,
    })
  }
  return { text: parts.join('\n\n'), sources }
}
