import { useEffect, useRef, useState } from 'react'
import { Play, Square, FlaskConical } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { PageHeader, Panel, StatCard } from '../../components/admin/AdminUI'
import { Button, Field, Input, Select } from '../../components/ui'
import { useCollection } from '../../hooks'
import { datasetsDb, logActivity } from '../../services/dataStore'
import { simulateTraining } from '../../services/adminServices'
import { tooltipStyle } from '../../components/analysis/SeverityChart'

const ARCHS = ['LayoutLMv3 (document understanding)', 'BioBERT NER', 'TrOCR (handwriting OCR)', 'BiLSTM-CRF', 'Custom CNN classifier']
const axis = { fontSize: 11, fill: 'var(--app-muted)' }

export default function Training() {
  const datasets = useCollection(datasetsDb)
  const [cfg, setCfg] = useState({ dataset: '', arch: ARCHS[0], epochs: 20, batch: 16, lr: '0.0003' })
  const [metrics, setMetrics] = useState([])
  const [logs, setLogs] = useState([])
  const [state, setState] = useState('idle') // idle | running | done | cancelled
  const stopRef = useRef(null)
  const logEnd = useRef(null)

  useEffect(() => () => stopRef.current?.(), [])
  useEffect(() => {
    logEnd.current?.scrollIntoView({ block: "nearest" })
  }, [logs])

  const log = (line) => setLogs((l) => [...l, `[${new Date().toLocaleTimeString()}] ${line}`])

  const start = () => {
    setMetrics([])
    setLogs([])
    setState('running')
    const ds = datasets.find((d) => d.id === cfg.dataset)
    log(`SIMULATION started — no model is being trained.`)
    log(`Dataset: ${ds?.name || '—'} · Architecture: ${cfg.arch} · epochs=${cfg.epochs} batch=${cfg.batch} lr=${cfg.lr}`)
    stopRef.current = simulateTraining({ epochs: +cfg.epochs }, (m) => {
      setMetrics((x) => [...x, m])
      log(`epoch ${m.epoch}/${cfg.epochs}  train_loss=${m.trainLoss}  val_loss=${m.valLoss}  acc=${m.accuracy}`)
      if (m.done) {
        setState('done')
        log('Simulation finished. Connect a training backend to train real models.')
        logActivity(`Simulated training run completed (${cfg.arch})`)
      }
    })
  }

  const cancel = () => {
    stopRef.current?.()
    setState('cancelled')
    log('Simulation cancelled by user.')
  }

  const last = metrics.at(-1)
  const progress = metrics.length / cfg.epochs

  return (
    <>
      <PageHeader title="Model Training" description="Interface for a future training backend. Runs here are simulated with synthetic metrics." />
      <div className="mb-5 flex items-center gap-2 rounded-xl border border-dashed border-line-strong bg-subtle px-3.5 py-2.5 text-sm text-fg">
        <FlaskConical className="size-4 shrink-0" />
        Simulated training workflow — metrics below are generated for demonstration and do not reflect any real model.
      </div>
      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <Panel title="Configuration">
          <div className="space-y-3.5">
            <Field label="Dataset">
              {(id) => (
                <Select id={id} value={cfg.dataset} onChange={(e) => setCfg({ ...cfg, dataset: e.target.value })} disabled={state === 'running'}>
                  <option value="">Select a dataset…</option>
                  {datasets.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (v{d.version})
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Model architecture">
              {(id) => (
                <Select id={id} value={cfg.arch} onChange={(e) => setCfg({ ...cfg, arch: e.target.value })} disabled={state === 'running'}>
                  {ARCHS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </Select>
              )}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Epochs">
                {(id) => <Input id={id} type="number" min={1} max={200} value={cfg.epochs} onChange={(e) => setCfg({ ...cfg, epochs: Math.max(1, Math.min(200, +e.target.value || 1)) })} disabled={state === 'running'} />}
              </Field>
              <Field label="Batch size">
                {(id) => (
                  <Select id={id} value={cfg.batch} onChange={(e) => setCfg({ ...cfg, batch: +e.target.value })} disabled={state === 'running'}>
                    {[8, 16, 32, 64].map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <Field label="Learning rate">{(id) => <Input id={id} value={cfg.lr} onChange={(e) => setCfg({ ...cfg, lr: e.target.value })} disabled={state === 'running'} />}</Field>
            {state === 'running' ? (
              <Button variant="danger" icon={Square} className="w-full" onClick={cancel}>
                Cancel training
              </Button>
            ) : (
              <Button variant="primary" icon={Play} className="w-full" disabled={!cfg.dataset} onClick={start}>
                Start simulated training
              </Button>
            )}
          </div>
        </Panel>

        <div className="min-w-0 space-y-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-muted">
              <span>Training progress {state !== 'idle' && `· ${state}`}</span>
              <span>
                {metrics.length}/{cfg.epochs} epochs
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-subtle" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Training loss" value={last?.trainLoss ?? '—'} />
            <StatCard label="Validation loss" value={last?.valLoss ?? '—'} />
            <StatCard label="Accuracy" value={last ? `${(last.accuracy * 100).toFixed(1)}%` : '—'} />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Training & validation loss">
              <div className="h-56">
                <ResponsiveContainer>
                  <LineChart data={metrics} margin={{ left: -18, right: 8, top: 4 }}>
                    <CartesianGrid stroke="var(--app-border)" vertical={false} />
                    <XAxis dataKey="epoch" tick={axis} tickLine={false} axisLine={false} />
                    <YAxis tick={axis} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="trainLoss" name="Training loss" stroke="var(--app-text)" strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="valLoss" name="Validation loss" stroke="var(--app-faint)" strokeDasharray="6 4" strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel title="Accuracy">
              <div className="h-56">
                <ResponsiveContainer>
                  <LineChart data={metrics} margin={{ left: -18, right: 8, top: 4 }}>
                    <CartesianGrid stroke="var(--app-border)" vertical={false} />
                    <XAxis dataKey="epoch" tick={axis} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 1]} tick={axis} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="accuracy" name="Accuracy" stroke="var(--app-text)" strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>
          <Panel title="Training logs">
            <pre className="scroll-thin h-48 overflow-auto rounded-lg bg-neutral-950 p-3 font-mono text-xs leading-relaxed text-neutral-300">
              {logs.length ? logs.join('\n') : 'Logs will appear here.'}
              <span ref={logEnd} />
            </pre>
          </Panel>
        </div>
      </div>
    </>
  )
}
