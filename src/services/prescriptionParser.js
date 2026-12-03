// Prescription parsing + medicine identification (rule-based demo implementation).
// It only identifies names present in the local demo medicine table, plus short
// unrecognised entries that look like medicine names (flagged for verification).
import { USE_MOCK, ENDPOINTS, apiFetch } from './config'
import { findMentions, buildMedicine } from './medicineMappingService'
import { extractDosage, extractStrength } from './dosageExtractionService'

const STOPWORDS = new Set(
  'check checking interaction interactions between medicine medicines tablet tablets daily rx patient dr please analyze analyse analysis my prescription the is are safe can i take together what about and with for of to a an in on this these those also hello hi thanks need help'.split(' '),
)

const LIST_SPLIT = /[,;+]|\band\b|\bwith\b|\bplus\b/i
const SEPARATOR = /\s[—–-]\s/
const UNKNOWN_CANDIDATE = /^([A-Za-z][A-Za-z-]{2,})(\s+\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu))?$/i

function segmentsFor(line) {
  if (SEPARATOR.test(line)) return { segments: [line], isList: false }
  const chunks = line.split(LIST_SPLIT).map((c) => c.trim()).filter(Boolean)
  const meaningful = chunks.filter((c) => findMentions(c).length || /\d\s*(mg|mcg|ml|g)\b/i.test(c) || UNKNOWN_CANDIDATE.test(c))
  return chunks.length > 1 && meaningful.length >= 2 ? { segments: chunks, isList: true } : { segments: [line], isList: false }
}

function medicineFromSegment(segment, mention) {
  const sep = segment.search(SEPARATOR)
  const left = sep >= 0 ? segment.slice(0, sep) : segment
  const right = sep >= 0 ? segment.slice(sep) : segment
  const afterName = left.slice(mention ? mention.end : 0)
  const { strength, unit } = extractStrength(afterName)
  const freqText = right.replace(/\bmaximum [^.;]+/i, '')
  const dosage = extractDosage(freqText)
  const instructions = extractDosage(right).instructions
  return { strength, unit, ...dosage, instructions }
}

/**
 * @param {string} text Prescription text (OCR output or typed by the user)
 * @returns {Promise<object[]>} medicine objects (see buildMedicine)
 */
export async function parsePrescription(text, { signal } = {}) {
  if (!USE_MOCK) {
    const res = await apiFetch(ENDPOINTS.parser, { method: 'POST', body: { text }, signal })
    return res.medicines
  }
  const medicines = []
  const lines = text
    .split(/\n+/)
    .map((l) => l.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter(Boolean)

  for (const line of lines) {
    if (/^[A-Za-z ]{2,20}:/.test(line)) continue // "Patient: ..." style headers
    const { segments, isList } = segmentsFor(line)
    for (const seg of segments) {
      const mentions = findMentions(seg)
      if (mentions.length) {
        mentions.forEach((m, i) => {
          const piece = seg.slice(m.index, mentions[i + 1]?.index ?? seg.length)
          const shifted = { ...m, end: m.end - m.index }
          medicines.push(buildMedicine({ originalName: m.text, mention: m, fields: medicineFromSegment(piece, shifted) }))
        })
        continue
      }
      const cand = seg.match(UNKNOWN_CANDIDATE)
      if (cand && !STOPWORDS.has(cand[1].toLowerCase()) && (isList || cand[2])) {
        const name = cand[1].charAt(0).toUpperCase() + cand[1].slice(1)
        medicines.push(buildMedicine({ originalName: name, mention: null, fields: medicineFromSegment(seg, { end: cand[1].length }) }))
      }
    }
  }

  // Merge exact duplicates (same name mentioned twice).
  const seen = new Set()
  return medicines.filter((m) => {
    const k = (m.generic || m.originalName).toLowerCase() + '|' + (m.strength || '')
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}
