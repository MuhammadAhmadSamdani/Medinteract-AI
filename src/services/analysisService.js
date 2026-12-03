// Orchestrates the prescription pipeline:
// Upload → OCR → Text extraction → Medicine identification → Brand-to-generic
// mapping → Dosage extraction → [User verification] → Interaction lookup → Report.
// In mock mode the step timings are simulated; the labels say so in the UI.
import { USE_MOCK, DEMO_BACKEND } from './config'
import { extractText } from './ocrService'
import { parsePrescription } from './prescriptionParser'
import { mapMedicines } from './medicineMappingService'
import { checkInteractions } from './interactionService'
import { sleep } from '../utils'

export const IS_MOCK_ANALYSIS = USE_MOCK || DEMO_BACKEND

export const PIPELINE_STEPS = [
  { key: 'upload', label: 'Uploading prescription' },
  { key: 'prepare', label: 'Preparing document' },
  { key: 'extract', label: 'Extracting prescription text' },
  { key: 'identify', label: 'Identifying medicine names' },
  { key: 'map', label: 'Mapping brand names to generic names' },
  { key: 'dosage', label: 'Extracting dosage information' },
  { key: 'interactions', label: 'Checking drug interactions' },
  { key: 'report', label: 'Preparing analysis report' },
]

const delay = (signal) => sleep(IS_MOCK_ANALYSIS ? 450 + Math.random() * 450 : 0, signal)

/**
 * Steps 1–6. Returns OCR text + identified medicines for the user to verify.
 * @param {{attachments: {name,type,size,blob}[], text: string}} input
 * @param {(index:number)=>void} onStep called with the index of the step now running
 */
export async function runExtraction({ attachments, text }, onStep, { signal } = {}) {
  onStep(0)
  await delay(signal)
  onStep(1)
  await delay(signal)
  onStep(2)
  const ocr = attachments.length ? await extractText(attachments, { signal }) : { text: '', sources: [] }
  const combined = [ocr.text, text].filter(Boolean).join('\n\n')
  await delay(signal)
  onStep(3)
  const medicines = await parsePrescription(combined, { signal })
  await delay(signal)
  onStep(4)
  await delay(signal)
  onStep(5)
  await delay(signal)
  return { ocr: { ...ocr, text: combined }, medicines }
}

/** Steps 7–8, run after the user has verified the medicine list. */
export async function runInteractionCheck(medicines, onStep, { signal } = {}) {
  onStep(6)
  const mapped = await mapMedicines(medicines, { signal })
  const result = await checkInteractions(mapped, { signal })
  await delay(signal)
  onStep(7)
  await delay(signal)
  return { medicines: mapped, result }
}
