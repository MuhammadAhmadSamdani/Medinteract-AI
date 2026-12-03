import { useState } from 'react'
import { Pill, MessageCircleQuestion, ShieldCheck, CircleHelp } from 'lucide-react'
import { InteractionCard } from './InteractionCard'
import { SeverityBadge } from './SeverityBadge'
import { Segmented } from '../ui'
import { T } from '../../data/translations'
import { useSettings } from '../../context/ThemeProvider'
import { strengthText } from './MedicineTable'
import { cn } from '../../utils'

const Section = ({ icon: Icon, title, children, ur }) => (
  <section className="space-y-2.5">
    <h4 className={cn('flex items-center gap-2 text-sm font-semibold', ur && 'urdu text-base')}>
      <Icon className="size-4 text-accent" />
      {title}
    </h4>
    {children}
  </section>
)

export function PatientAnalysis({ analysis }) {
  const { settings } = useSettings()
  const [lang, setLang] = useState(settings.language)
  const t = T[lang]
  const ur = lang === 'ur'
  const { medicines, result } = analysis
  const s = result.summary
  const missing = (v) => (v ? v : <span className="italic text-amber-700 dark:text-amber-400/90">{t.notIdentified}</span>)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          size="sm"
          value={lang}
          onChange={setLang}
          options={[
            { value: 'en', label: 'English' },
            { value: 'ur', label: 'اردو' },
          ]}
        />
        {ur && <span className="text-xs text-muted">Urdu translation is a demonstration and may be incomplete.</span>}
      </div>

      <div dir={ur ? 'rtl' : 'ltr'} className={cn('space-y-6', ur && 'urdu')}>
        <Section icon={ShieldCheck} title={t.summaryTitle} ur={ur}>
          <p className="text-[15px] leading-relaxed">{t.summary(s.medicines, s.interactions, s.high)}</p>
          {s.unknown > 0 && <p className="text-sm text-muted">{t.unknownPairs}</p>}
        </Section>

        <Section icon={Pill} title={t.medicines} ur={ur}>
          <ul className="grid gap-2 sm:grid-cols-2" dir="ltr">
            {medicines.map((m) => (
              <li key={m.id} className="rounded-xl border border-line bg-surface p-3">
                <div className="font-medium">{m.brand || m.originalName}</div>
                <div className="text-xs text-muted">{m.generic || 'Generic name requires verification'}</div>
                <dl className={cn('mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[13px]', ur && 'urdu text-sm')} dir={ur ? 'rtl' : 'ltr'}>
                  <dt className="text-muted">{t.strength}</dt>
                  <dd dir="ltr" className={ur ? 'text-right' : ''}>
                    {missing(strengthText(m))}
                  </dd>
                  <dt className="text-muted">{t.dose}</dt>
                  <dd dir="ltr" className={ur ? 'text-right' : ''}>
                    {missing(m.dose)}
                  </dd>
                  <dt className="text-muted">{t.howOften}</dt>
                  <dd dir="ltr" className={ur ? 'text-right' : ''}>
                    {missing(m.frequency)}
                  </dd>
                  <dt className="text-muted">{t.duration}</dt>
                  <dd dir="ltr" className={ur ? 'text-right' : ''}>
                    {missing(m.duration)}
                  </dd>
                </dl>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={CircleHelp} title={t.interactions} ur={ur}>
          {result.interactions.length === 0 ? (
            <div className="rounded-xl border border-l-[3px] border-line border-l-green-600 bg-surface p-3.5 text-sm">
              <div className="mb-1">
                <SeverityBadge severity="none" label={t.severity.none} />
              </div>
              <p>{t.noInteractions}</p>
              <p className="text-muted">{t.notSafeGuarantee}</p>
            </div>
          ) : (
            <div className="space-y-2" dir="ltr">
              {result.interactions.map((ix, i) => (
                <InteractionCard key={ix.id} ix={ix} view="patient" lang={lang} defaultOpen={i === 0} />
              ))}
            </div>
          )}
        </Section>

        <div className="grid gap-6 sm:grid-cols-2">
          <Section icon={ShieldCheck} title={t.precautions} ur={ur}>
            <ul className={cn('list-disc space-y-1 text-sm marker:text-faint', ur ? 'pr-5' : 'pl-5')}>
              {t.generalPrecautions.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Section>
          <Section icon={MessageCircleQuestion} title={t.questions} ur={ur}>
            <ul className={cn('list-disc space-y-1 text-sm marker:text-faint', ur ? 'pr-5' : 'pl-5')}>
              {t.doctorQuestions.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </div>
  )
}
