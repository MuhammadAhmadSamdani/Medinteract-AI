import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Handle,
  Position,
  useReactFlow,
  useNodesState,
  useEdgesState,
  useNodesInitialized,
  useInternalNode,
  getStraightPath,
  BaseEdge,
} from '@xyflow/react'
import { ZoomIn, ZoomOut, Maximize, Minimize2, Expand, RotateCcw, X } from 'lucide-react'
import { IconButton, Badge } from '../ui'
import { SeverityBadge, SeverityDot } from './SeverityBadge'
import { strengthText, Val } from './MedicineTable'
import { SEVERITY, severityRank } from '../../utils/severity'
import { cn } from '../../utils'

const handleStyle = { opacity: 0, width: 1, height: 1, minWidth: 0, minHeight: 0, border: 0, top: '50%', left: '50%' }

function MedicineNode({ data, selected }) {
  const sev = data.worst
  return (
    <div
      className={cn(
        'rounded-xl border bg-surface px-3 py-2 text-center shadow-sm transition-shadow',
        selected ? 'ring-2 ring-accent' : '',
      )}
      style={{ borderColor: sev ? SEVERITY[sev].color : 'var(--app-border-strong)', minWidth: 110 }}
    >
      <Handle type="target" position={Position.Top} style={handleStyle} isConnectable={false} />
      <div className="text-[13px] font-semibold leading-tight text-fg">{data.label}</div>
      <div className="text-[11px] leading-tight text-muted">{data.sub}</div>
      <Handle type="source" position={Position.Bottom} style={handleStyle} isConnectable={false} />
    </div>
  )
}

const nodeTypes = { medicine: MedicineNode }

/** Point where the line from a node's centre towards (tx, ty) leaves the node's border. */
function borderPoint(node, tx, ty, gap = 3) {
  const w = node.measured?.width ?? 110
  const h = node.measured?.height ?? 44
  const cx = node.internals.positionAbsolute.x + w / 2
  const cy = node.internals.positionAbsolute.y + h / 2
  const dx = tx - cx
  const dy = ty - cy
  if (!dx && !dy) return { x: cx, y: cy }
  const scale = 1 / Math.max(Math.abs(dx) / (w / 2 + gap), Math.abs(dy) / (h / 2 + gap))
  return { x: cx + dx * scale, y: cy + dy * scale, cx, cy }
}

/** Straight edge that starts and ends at node borders instead of node centres. */
function FloatingEdge({ id, source, target, style, label, labelStyle, labelBgPadding, labelBgBorderRadius, interactionWidth }) {
  const s = useInternalNode(source)
  const t = useInternalNode(target)
  if (!s || !t) return null
  const sc = borderPoint(s, 0, 0)
  const tc = borderPoint(t, 0, 0)
  const sp = borderPoint(s, tc.cx, tc.cy)
  const tp = borderPoint(t, sc.cx, sc.cy)
  const [path, labelX, labelY] = getStraightPath({ sourceX: sp.x, sourceY: sp.y, targetX: tp.x, targetY: tp.y })
  return (
    <BaseEdge
      id={id}
      path={path}
      style={style}
      label={label}
      labelX={labelX}
      labelY={labelY}
      labelStyle={labelStyle}
      labelShowBg
      labelBgPadding={labelBgPadding}
      labelBgBorderRadius={labelBgBorderRadius}
      interactionWidth={interactionWidth}
    />
  )
}

const edgeTypes = { floating: FloatingEdge }

function layout(medicines, pairs) {
  const n = medicines.length
  const r = Math.max(150, n * 48)
  return medicines.map((m, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2
    const worst = pairs
      .filter((p) => (p.aId === m.id || p.bId === m.id) && p.status === 'interaction')
      .map((p) => p.severity)
      .sort((a, b) => severityRank(a) - severityRank(b))[0]
    return {
      id: m.id,
      type: 'medicine',
      zIndex: 10,
      position: n === 1 ? { x: 0, y: 0 } : { x: Math.cos(angle) * r, y: Math.sin(angle) * r },
      data: { label: m.brand || m.originalName, sub: m.generic || 'Unmapped', medicine: m, worst },
    }
  })
}

const FILTERS = ['high', 'moderate', 'low', 'unknown']

function buildEdges(pairs, filters, selectedId) {
  return pairs
    .filter((p) => p.status !== 'none' && filters[p.severity])
    .map((p) => {
      const color = SEVERITY[p.severity].color
      const selected = selectedId === `${p.aId}~${p.bId}`
      return {
        id: `${p.aId}~${p.bId}`,
        source: p.aId,
        target: p.bId,
        type: 'floating',
        data: p,
        interactionWidth: 18,
        style: {
          stroke: color,
          strokeWidth: selected ? 4 : p.severity === 'high' ? 3 : 2.25,
          strokeDasharray: p.status === 'unknown' ? '6 5' : undefined,
          opacity: selected || !selectedId ? 1 : 0.55,
        },
        markerEnd: undefined,
        label: selected ? SEVERITY[p.severity].label : undefined,
        labelStyle: { fontSize: 11, fontWeight: 600, fill: color },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 6,
      }
    })
}

function Graph({ analysis, height }) {
  const { medicines, result } = analysis
  const rf = useReactFlow()
  const initialNodes = useMemo(() => layout(medicines, result.pairs), [medicines, result.pairs])
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [filters, setFilters] = useState({ high: true, moderate: true, low: true, unknown: true })
  const [selection, setSelection] = useState(null) // {type:'node'|'edge', id}
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    setEdges(buildEdges(result.pairs, filters, selection?.type === 'edge' ? selection.id : null))
  }, [result.pairs, filters, selection, setEdges])

  const initialized = useNodesInitialized()
  useEffect(() => {
    if (!initialized) return
    const t = setTimeout(() => rf.fitView({ padding: 0.2, duration: 250 }), 60)
    return () => clearTimeout(t)
  }, [initialized, fullscreen, rf])

  useEffect(() => {
    if (!fullscreen) return
    const onKey = (e) => e.key === 'Escape' && setFullscreen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [fullscreen])

  const reset = useCallback(() => {
    setNodes(initialNodes)
    setFilters({ high: true, moderate: true, low: true, unknown: true })
    setSelection(null)
    setTimeout(() => rf.fitView({ padding: 0.25, duration: 250 }), 30)
  }, [initialNodes, rf, setNodes])

  const selectedMedicine = selection?.type === 'node' ? medicines.find((m) => m.id === selection.id) : null
  const selectedPair = selection?.type === 'edge' ? result.pairs.find((p) => `${p.aId}~${p.bId}` === selection.id) : null
  const selectedIx = selectedPair?.interactionId ? result.interactions.find((i) => i.id === selectedPair.interactionId) : null
  const nameOf = (id) => {
    const m = medicines.find((x) => x.id === id)
    return m?.brand || m?.originalName
  }

  const visibleCount = edges.length

  return (
    <div className={cn(fullscreen ? 'fixed inset-0 z-[90] flex flex-col bg-bg p-4' : 'relative')}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Severity filters">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilters((s) => ({ ...s, [f]: !s[f] }))}
              aria-pressed={filters[f]}
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors',
                filters[f] ? 'border-line-strong bg-surface text-fg' : 'border-line bg-transparent text-faint line-through',
              )}
            >
              <SeverityDot severity={f} />
              {SEVERITY[f].label}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5">
          <IconButton size="sm" label="Zoom in" icon={ZoomIn} onClick={() => rf.zoomIn({ duration: 200 })} />
          <IconButton size="sm" label="Zoom out" icon={ZoomOut} onClick={() => rf.zoomOut({ duration: 200 })} />
          <IconButton size="sm" label="Fit view" icon={Maximize} onClick={() => rf.fitView({ padding: 0.25, duration: 250 })} />
          <IconButton size="sm" label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} icon={fullscreen ? Minimize2 : Expand} onClick={() => setFullscreen(!fullscreen)} />
          <IconButton size="sm" label="Reset graph" icon={RotateCcw} onClick={reset} />
        </div>
      </div>

      <div className={cn('relative flex flex-col gap-3 lg:flex-row', fullscreen && 'min-h-0 flex-1')}>
        <div className={cn('flex min-w-0 flex-1 flex-col gap-2', fullscreen && 'min-h-0')}>
        <div
          className={cn('relative min-w-0 overflow-hidden rounded-xl border border-line bg-subtle/40', fullscreen && 'min-h-0 flex-1')}
          style={fullscreen ? undefined : { height }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            elevateEdgesOnSelect={false}
            defaultEdgeOptions={{ zIndex: 0 }}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            minZoom={0.3}
            maxZoom={2.5}
            nodesConnectable={false}
            onNodeClick={(_, n) => setSelection({ type: 'node', id: n.id })}
            onEdgeClick={(_, e) => setSelection({ type: 'edge', id: e.id })}
            onPaneClick={() => setSelection(null)}
            proOptions={{ hideAttribution: false }}
          >
            <Background gap={20} size={1} color="var(--app-border)" />
          </ReactFlow>
          {visibleCount === 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-muted">No interaction lines match the current filters.</div>
          )}
        </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-[11px] text-muted" aria-label="Legend">
            <span className="font-medium">Legend</span>
            {['high', 'moderate', 'low'].map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded" style={{ background: SEVERITY[s].color }} /> {SEVERITY[s].label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed" style={{ borderColor: SEVERITY.unknown.color }} /> Unknown
            </span>
          </div>
        </div>

        <aside className={cn('w-full shrink-0 rounded-xl border border-line bg-surface p-3.5 text-[13px] lg:w-72', fullscreen && 'lg:overflow-y-auto')} aria-live="polite">
          {!selection && (
            <div className="text-muted">
              <p className="font-medium text-fg">Explore the network</p>
              <p className="mt-1">Click a medicine to see its details, or a line to see the interaction. Drag nodes to rearrange them.</p>
              <p className="mt-3 text-xs">
                {medicines.length} medicines · {result.summary.interactions} interactions · {result.summary.unknown} unknown pairs
              </p>
            </div>
          )}
          {selectedMedicine && (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{selectedMedicine.brand || selectedMedicine.originalName}</div>
                  <div className="text-xs text-muted">{selectedMedicine.generic || 'Generic not identified'}</div>
                </div>
                <IconButton size="sm" label="Close details" icon={X} onClick={() => setSelection(null)} />
              </div>
              <dl className="grid grid-cols-[96px_1fr] gap-x-2 gap-y-1.5">
                <dt className="text-muted">Ingredients</dt>
                <dd>
                  <Val v={selectedMedicine.ingredients?.join(' + ')} fallback="Requires verification" />
                </dd>
                <dt className="text-muted">Strength</dt>
                <dd>
                  <Val v={strengthText(selectedMedicine)} />
                </dd>
                <dt className="text-muted">Dose</dt>
                <dd>
                  <Val v={selectedMedicine.dose} />
                </dd>
                <dt className="text-muted">Frequency</dt>
                <dd>
                  <Val v={selectedMedicine.frequency} />
                </dd>
                <dt className="text-muted">Category</dt>
                <dd>
                  <Val v={selectedMedicine.category} fallback="Requires verification" />
                </dd>
              </dl>
              <div className="pt-1 text-xs text-muted">Interactions:</div>
              <ul className="space-y-1">
                {result.pairs
                  .filter((p) => (p.aId === selectedMedicine.id || p.bId === selectedMedicine.id) && p.status !== 'none')
                  .map((p) => (
                    <li key={p.aId + p.bId}>
                      <button onClick={() => setSelection({ type: 'edge', id: `${p.aId}~${p.bId}` })} className="flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-1 hover:bg-hover">
                        <span>{nameOf(p.aId === selectedMedicine.id ? p.bId : p.aId)}</span>
                        <SeverityBadge severity={p.severity} />
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          {selectedPair && (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold">
                  {nameOf(selectedPair.aId)} + {nameOf(selectedPair.bId)}
                </div>
                <IconButton size="sm" label="Close details" icon={X} onClick={() => setSelection(null)} />
              </div>
              <SeverityBadge severity={selectedPair.severity} />
              {selectedIx ? (
                <>
                  <p>{selectedIx.description}</p>
                  <p className="text-muted">
                    <span className="font-medium text-fg">Mechanism: </span>
                    {selectedIx.mechanism}
                  </p>
                  <p className="text-muted">
                    <span className="font-medium text-fg">Monitoring: </span>
                    {selectedIx.monitoring.join(', ')}
                  </p>
                  <Badge tone="amber">Demo record · not verified</Badge>
                </>
              ) : (
                <p className="text-muted">This pair could not be checked because at least one medicine was not recognised in the database. Interaction status is unknown.</p>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export function InteractionGraph({ analysis, height = 380 }) {
  return (
    <ReactFlowProvider>
      <Graph analysis={analysis} height={height} />
    </ReactFlowProvider>
  )
}

