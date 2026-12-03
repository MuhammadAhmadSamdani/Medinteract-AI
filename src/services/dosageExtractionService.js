// Rule-based dosage extraction used by the demo parser.
// Returns null for anything not explicitly present — it never guesses.

const FREQUENCIES = [
  [/\b(four times (a |per )?day|four times daily|qid|qds)\b/i, 'Four times daily'],
  [/\b(three times (a |per )?day|three times daily|tds|tid)\b/i, 'Three times daily'],
  [/\b(twice (a |per )?day|twice daily|two times daily|bd|bid)\b/i, 'Twice daily'],
  [/\bevery\s+(\d+)\s*(hours?|hrs?|h)\b/i, (m) => `Every ${m[1]} hours`],
  [/\b(once (a |per )?day|once daily|od|daily)\b/i, 'Once daily'],
  [/\b(at night|at bedtime|nightly|hs)\b/i, 'Once daily at night'],
  [/\b(when required|as needed|as required|prn)\b/i, 'As needed (PRN)'],
  [/\b(once weekly|weekly)\b/i, 'Once weekly'],
]

const ROUTES = [
  [/\b(oral|orally|by mouth|po)\b/i, 'Oral'],
  [/\b(iv|intravenous)\b/i, 'Intravenous'],
  [/\b(im|intramuscular)\b/i, 'Intramuscular'],
  [/\b(topical|apply)\b/i, 'Topical'],
  [/\b(inhal(e|ed|ation)|inhaler|puffs?)\b/i, 'Inhalation'],
  [/\b(sublingual)\b/i, 'Sublingual'],
]

const INSTRUCTION_PATTERNS = [
  /\b(after|before|with) (meals?|food|breakfast|lunch|dinner)\b/i,
  /\bin the (morning|evening)\b/i,
  /\bmaximum [^.;]+/i,
  /\bavoid [^.;]+/i,
  /\bdo not [^.;]+/i,
]

const STRENGTH_RE = /(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?)\s*(mg|mcg|µg|g|ml|iu|units?|%)\b/i
const DOSE_RE = /(\d+(?:\.\d+)?(?:\s*(?:-|to)\s*\d+(?:\.\d+)?)?|one|two|half|½)\s*(tablets?|tabs?|capsules?|caps?|ml|drops?|puffs?|sachets?|teaspoons?|tsp)\b/i
const DURATION_RE = /\bfor\s+(\d+)\s*(days?|weeks?|months?)\b/i

const normaliseUnit = (u) => {
  const l = u.toLowerCase()
  if (l === 'µg') return 'mcg'
  if (l.startsWith('unit')) return 'units'
  return l === 'iu' ? 'IU' : l
}

export function extractStrength(text) {
  const m = text.match(STRENGTH_RE)
  return m ? { strength: m[1].replace(/\s+/g, ''), unit: normaliseUnit(m[2]) } : { strength: null, unit: null }
}

export function extractDosage(text) {
  const dose = text.match(DOSE_RE)
  const dur = text.match(DURATION_RE)
  let frequency = null
  for (const [re, label] of FREQUENCIES) {
    const m = text.match(re)
    if (m) {
      frequency = typeof label === 'function' ? label(m) : label
      if (frequency !== 'As needed (PRN)' && /\b(when required|as needed|prn)\b/i.test(text)) frequency += ', when required'
      break
    }
  }
  let route = null
  for (const [re, label] of ROUTES) {
    if (re.test(text)) {
      route = label
      break
    }
  }
  const instructions = INSTRUCTION_PATTERNS.map((re) => text.match(re)?.[0])
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
  return {
    dose: dose ? `${dose[1]} ${dose[2].toLowerCase()}` : null,
    frequency,
    route,
    duration: dur ? `${dur[1]} ${dur[2].toLowerCase()}` : null,
    instructions: instructions.length ? instructions.join('. ') : null,
  }
}
