// RAG response generation.
// MOCK MODE: template responses built ONLY from the retrieved analysis records.
// No language model runs. Responses are labelled "Demo response" in the UI.
// A real RAG backend must explain retrieved database evidence, never invent interactions.
import { USE_MOCK, ENDPOINTS, apiFetch } from './config'
import { sleep, display } from '../utils'
import { SEVERITY } from '../utils/severity'

const DEFAULT_SUGGESTIONS = [
  'Explain this interaction in simple words',
  'What does moderate severity mean?',
  'Which medicines require further verification?',
  'Explain the difference between brand and generic names',
  'Show the interaction graph',
  'What questions should I ask my doctor?',
]

const pick = (variant, options) => options[variant % options.length]

function topInteraction(analysis) {
  return analysis?.result?.interactions?.[0]
}

const intents = [
  {
    test: /simple|explain.*interaction|what does this mean/i,
    run: ({ analysis, variant, view }) => {
      const ix = topInteraction(analysis)
      if (!ix)
        return {
          content:
            'No known interactions were detected in the available data for this prescription. This does not guarantee that the medicines are safe to take together — please confirm with your doctor or pharmacist.',
        }
      const lead = pick(variant, ['In simple words:', 'Put simply:', 'Here is a plain-language summary:'])
      return {
        content: `${lead} **${ix.aName}** and **${ix.bName}** have a **${SEVERITY[ix.severity].label.toLowerCase()}**-severity interaction in the demo data.\n\n${ix.patient?.en || ix.description}\n\n- Possible risks: ${ix.risks.join(', ')}\n- Symptoms to mention to a professional: ${ix.sideEffects.join(', ')}\n\nPlease do not stop or change any medicine yourself — speak to your doctor or pharmacist.`,
        details:
          view === 'doctor'
            ? `Mechanism (${ix.type}): ${ix.mechanism}\nClinical consequence: ${ix.consequences}\nMonitoring: ${ix.monitoring.join(', ')}\nReference: none attached (demo record).`
            : `Why this happens: ${ix.mechanism}\nThis explanation comes from a demo record that has not been clinically verified.`,
      }
    },
  },
  {
    test: /\b(moderate|severity|high|low)\b/i,
    run: () => ({
      content:
        'Severity levels describe how significant an interaction may be:\n\n- **High** — may cause serious harm; a healthcare professional should review it promptly.\n- **Moderate** — may need extra care, dose timing or monitoring.\n- **Low** — usually minor, but worth mentioning.\n- **Unknown** — the pair could not be checked, often because a medicine was not recognised.\n\nA severity level is not a diagnosis. Only your doctor or pharmacist can judge what it means for you.',
    }),
  },
  {
    test: /verif|uncertain|missing|not identified/i,
    run: ({ analysis }) => {
      const meds = analysis?.medicines || []
      const flagged = meds
        .map((m) => {
          const missing = ['strength', 'dose', 'frequency', 'route', 'duration'].filter((k) => !m[k])
          const unmapped = m.mapping?.status === 'unmapped'
          return unmapped || missing.length ? { m, missing, unmapped } : null
        })
        .filter(Boolean)
      if (!flagged.length) return { content: 'All identified medicines have their key fields filled in. Every result in this demo still requires verification by a healthcare professional because the data is not clinically verified.' }
      return {
        content:
          'These medicines need further verification:\n\n' +
          flagged
            .map(({ m, missing, unmapped }) =>
              `- **${m.originalName}** — ${unmapped ? 'not found in the medicine database' : ''}${unmapped && missing.length ? '; ' : ''}${missing.length ? `missing ${missing.join(', ')}` : ''}`,
            )
            .join('\n') +
          '\n\nYou can correct these by choosing **Edit medicines** on the analysis above.',
      }
    },
  },
  {
    test: /brand|generic/i,
    run: ({ analysis }) => {
      const ex = (analysis?.medicines || []).find((m) => m.brand && m.generic)
      return {
        content: `A **brand name** is the commercial name a manufacturer gives a medicine. A **generic name** is the name of the active ingredient, which stays the same whichever company makes it.${
          ex ? `\n\nFor example, in this prescription **${ex.brand}** maps to the generic **${ex.generic}** (${ex.ingredients.join(' + ')}).` : ''
        }\n\nInteraction checks work on generic ingredients, which is why brand names are mapped first. The mappings in this demo come from sample data and are not verified.`,
      }
    },
  },
  {
    test: /graph|network|visual/i,
    run: () => ({
      content: 'Here is the interaction network for this prescription. Each node is a medicine and each line is an interaction found in the demo data. Click a node or a line for details.',
      showGraph: true,
    }),
  },
  {
    test: /question|ask.*(doctor|pharmacist)/i,
    run: ({ analysis }) => {
      const ix = topInteraction(analysis)
      const qs = [
        ix ? `Is it intended that I take ${ix.aName} and ${ix.bName} together?` : 'Is it intended that I take all of these medicines together?',
        'Which symptoms should make me contact you straight away?',
        'Do I need any blood tests or check-ups while taking these medicines?',
        'Should any of these be taken at different times of day?',
        'Are there foods, drinks, supplements or other medicines I should avoid?',
      ]
      return { content: 'Questions you could ask your doctor or pharmacist:\n\n' + qs.map((q) => `- ${q}`).join('\n') }
    },
  },
  {
    test: /list|medicines|what.*(found|identified)/i,
    run: ({ analysis }) => ({
      content:
        'Medicines identified in this prescription:\n\n' +
        (analysis?.medicines || [])
          .map((m) => `- **${m.originalName}** → ${display(m.generic, 'generic not identified')}; strength ${display(m.strength ? `${m.strength} ${m.unit || ''}` : null)}; dose ${display(m.dose)}`)
          .join('\n'),
    }),
  },
]

export async function generateResponse({ question, analysis, view = 'patient', variant = 0 }, { signal } = {}) {
  if (!USE_MOCK) return apiFetch(ENDPOINTS.rag, { method: 'POST', body: { question, analysis, view }, signal })
  await sleep(700 + Math.random() * 600, signal)
  const intent = intents.find((i) => i.test.test(question))
  const base = intent
    ? intent.run({ analysis, variant, view })
    : {
        content:
          'This demo assistant can only answer a fixed set of questions about the current analysis — it does not run a language model. Try one of the suggested questions below.',
      }
  return {
    ...base,
    mock: true,
    suggestions: DEFAULT_SUGGESTIONS.filter((s) => s.toLowerCase() !== question.toLowerCase()).slice(0, 4),
  }
}

export { DEFAULT_SUGGESTIONS }
