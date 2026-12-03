import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Timer, Download, Upload, FileImage, SquarePen } from 'lucide-react'
import { Composer } from '../components/composer/Composer'
import { CameraModal } from '../components/camera/CameraModal'
import { AnalysisMessage } from '../components/analysis/AnalysisMessage'
import { TemporaryIndicator } from '../components/analysis/Notices'
import { UserMessage, AssistantShell, AssistantTextMessage, TypingIndicator, Suggestions } from '../components/chat/Messages'
import { IconButton, Tooltip, Badge } from '../components/ui'
import { useHistory } from '../context/HistoryContext'
import { useSettings } from '../context/ThemeProvider'
import { useUI } from '../context/UIContext'
import { useToast } from '../context/ToastContext'
import { useAnalysisWorkflow, latestCompleteAnalysis } from '../features/useAnalysisWorkflow'
import { DEFAULT_SUGGESTIONS } from '../services/ragService'
import { downloadPdfReport, printReport } from '../services/reportService'
import { validateFile, resolveType, MAX_ATTACHMENTS } from '../utils/files'
import { renderSamplePrescription } from '../utils/sampleImage'
import { SAMPLE_PRESCRIPTIONS } from '../data/samplePrescriptions'
import { BRAND } from '../config/branding'
import { uid, cn } from '../utils'

function TopBar({ conv, temporary, onToggleTemporary, onDownload }) {
  const { setMobileSidebar } = useUI()
  const navigate = useNavigate()
  const hasReport = !!latestCompleteAnalysis(conv)
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 px-2 sm:px-3">
      <IconButton label="Open sidebar" icon={Menu} className="md:hidden" onClick={() => setMobileSidebar(true)} />
      <div className="flex min-w-0 items-center gap-2 px-1">
        <span className="truncate text-[15px] font-semibold">{conv && !temporary ? conv.title : BRAND.name}</span>
        <Badge className="hidden sm:inline-flex">Demo</Badge>
      </div>
      <div className="flex-1" />
      {hasReport && <IconButton label="Download report (PDF)" icon={Download} onClick={onDownload} />}
      {conv && (
        <IconButton label="New analysis" icon={SquarePen} className="md:hidden" onClick={() => navigate('/')} />
      )}
      {!conv || temporary ? (
        <Tooltip label={temporary ? 'Turn off temporary analysis' : 'Turn on temporary analysis'}>
          <button
            onClick={onToggleTemporary}
            aria-pressed={temporary}
            className={cn(
              'flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors',
              temporary ? 'bg-fg text-bg' : 'text-muted hover:bg-hover hover:text-fg',
            )}
          >
            <Timer className="size-4" />
            <span className="hidden sm:inline">Temporary</span>
          </button>
        </Tooltip>
      ) : null}
    </header>
  )
}

export default function Workspace({ temporary = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const history = useHistory()
  const { settings } = useSettings()
  const toast = useToast()
  const wf = useAnalysisWorkflow()

  const [tempId, setTempId] = useState(null)
  const conv = temporary ? (tempId ? history.get(tempId) : null) : id ? history.get(id) : null
  const [draftView, setDraftView] = useState(settings.defaultView)
  const view = conv?.view || draftView
  const [text, setText] = useState('')
  const [pending, setPending] = useState([]) // {id,file,url,type}
  const [camera, setCamera] = useState(null) // 'camera' | 'scan' | null
  const [dragging, setDragging] = useState(false)
  const [asking, setAsking] = useState(false)
  const bottomRef = useRef(null)
  const dragDepth = useRef(0)

  // Temporary conversations never outlive the temporary workspace.
  useEffect(() => {
    if (!temporary && history.temporaryConversations.length) history.clearTemporary()
  }, [temporary, history])

  useEffect(() => {
    if (temporary) setTempId(null)
  }, [temporary, location.key])

  // Reset composer when switching conversations
  useEffect(() => {
    setText('')
    setPending((p) => {
      p.forEach((x) => URL.revokeObjectURL(x.url))
      return []
    })
  }, [id, temporary])

  const lastMsg = conv?.messages.at(-1)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [conv?.messages.length, lastMsg?.analysis?.status, asking])

  const pendingCount = useRef(0)
  pendingCount.current = pending.length
  const addFiles = useCallback(
    (list) => {
      // Validate outside the state updater so toasts fire exactly once.
      const accepted = []
      for (const file of list) {
        const err = validateFile(file)
        if (err) {
          toast.error(err)
          continue
        }
        if (pendingCount.current + accepted.length >= MAX_ATTACHMENTS) {
          toast.error(`You can attach up to ${MAX_ATTACHMENTS} files at a time.`)
          break
        }
        accepted.push({ id: uid('f'), file, url: URL.createObjectURL(file), type: resolveType(file) })
      }
      if (accepted.length) {
        pendingCount.current += accepted.length
        setPending((cur) => [...cur, ...accepted])
      }
    },
    [toast],
  )

  const removeFile = (fid) =>
    setPending((cur) => {
      const f = cur.find((x) => x.id === fid)
      if (f) URL.revokeObjectURL(f.url)
      return cur.filter((x) => x.id !== fid)
    })

  if (!temporary && id && !conv) return <Navigate to="/" replace />
  if (!temporary && !id && settings.temporaryByDefault && location.state?.fromToggle !== true) return <Navigate to="/temporary" replace />

  const busy = wf.isRunning(conv) || asking
  const hasAnalysis = conv?.messages.some((m) => m.kind === 'analysis')

  const setView = (v) => (conv ? history.update(conv.id, (c) => ({ ...c, view: v }), { touch: false }) : setDraftView(v))

  const askQuestion = async (q, c = conv) => {
    setAsking(true)
    try {
      await wf.ask(c, q, { view })
    } finally {
      setAsking(false)
    }
  }

  const submit = async () => {
    const msgText = text.trim()
    const fileObjects = pending.map((p) => p.file)
    if (!msgText && !fileObjects.length) return
    let c = conv
    if (!c) {
      c = history.create({ temporary, view })
      if (temporary) setTempId(c.id)
      else navigate(`/c/${c.id}`)
    }
    setText('')
    pending.forEach((p) => URL.revokeObjectURL(p.url))
    setPending([])

    const isQuestion = fileObjects.length === 0 && (hasAnalysis || false)
    if (isQuestion) return askQuestion(msgText, c)
    const attachments = await history.storeAttachments(fileObjects, { temporary: c.temporary })
    wf.startAnalysis(c.id, { text: msgText, attachments, fileObjects })
  }

  const attachSample = async (sid) => {
    const file = await renderSamplePrescription(sid)
    addFiles([file])
  }

  const download = async (c = conv) => {
    try {
      await downloadPdfReport(c)
    } catch (e) {
      toast.error(e.message)
    }
  }

  const empty = !conv || conv.messages.length === 0
  const composer = (
    <Composer
      text={text}
      onTextChange={setText}
      files={pending}
      onAddFiles={addFiles}
      onRemoveFile={removeFile}
      onSubmit={submit}
      onStop={wf.isRunning(conv) ? () => wf.stop(conv.id) : undefined}
      busy={busy}
      view={view}
      onViewChange={setView}
      onScan={() => setCamera('scan')}
      onCamera={() => setCamera('camera')}
      placeholder={hasAnalysis ? 'Ask a follow-up question or upload another prescription...' : undefined}
      autoFocus
    />
  )

  return (
    <div
      className="relative flex h-full min-w-0 flex-1 flex-col"
      onDragEnter={(e) => {
        if (![...e.dataTransfer.types].includes('Files')) return
        dragDepth.current++
        setDragging(true)
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1)
        if (dragDepth.current === 0) setDragging(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        dragDepth.current = 0
        setDragging(false)
        if (e.dataTransfer.files?.length) addFiles([...e.dataTransfer.files])
      }}
    >
      <TopBar
        conv={conv}
        temporary={temporary}
        onDownload={() => download()}
        onToggleTemporary={() => navigate(temporary ? '/' : '/temporary', { state: { fromToggle: true } })}
      />

      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center px-4 pb-[12vh]">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="w-full max-w-[720px]">
            {temporary && <TemporaryIndicator />}
            <h1 className="mb-7 mt-2 text-center text-2xl font-semibold tracking-tight sm:text-[28px]">How can we help with your prescription?</h1>
            {composer}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-faint">Try a fictional sample:</span>
              {SAMPLE_PRESCRIPTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => attachSample(s.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[13px] text-muted transition-colors hover:bg-subtle hover:text-fg"
                >
                  <FileImage className="size-3.5" />
                  {s.label}
                </button>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-faint">
              Demo build: analysis uses mock services and sample data. Files stay in this browser. Not for clinical use.
            </p>
          </motion.div>
        </div>
      ) : (
        <>
          <div className="scroll-thin flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[860px] space-y-8 px-4 pb-6 pt-2 sm:px-6">
              {temporary && <TemporaryIndicator />}
              {conv.messages.map((m, i) => {
                const isLast = i === conv.messages.length - 1
                if (m.role === 'user') return <UserMessage key={m.id} msg={m} />
                if (m.kind === 'analysis')
                  return (
                    <AssistantShell key={m.id}>
                      <AnalysisMessage
                        analysis={m.analysis}
                        view={view}
                        onConfirm={(meds) => wf.confirmMedicines(conv.id, m.id, meds)}
                        onEdit={() => wf.editMedicines(conv.id, m.id)}
                        onRetry={() => wf.retry(conv, m)}
                        onDownload={async () => {
                          try {
                            await downloadPdfReport(conv, m.analysis)
                          } catch (e) {
                            toast.error(e.message)
                          }
                        }}
                        onPrint={() => {
                          try {
                            printReport(conv, m.analysis)
                          } catch (e) {
                            toast.error(e.message)
                          }
                        }}
                      />
                      {isLast && m.analysis.status === 'complete' && !busy && (
                        <div className="mt-5">
                          <p className="text-xs font-medium text-muted">Suggested follow-up questions</p>
                          <Suggestions items={DEFAULT_SUGGESTIONS} onPick={(q) => askQuestion(q)} className="mt-2" />
                        </div>
                      )}
                    </AssistantShell>
                  )
                return (
                  <AssistantTextMessage
                    key={m.id}
                    msg={m}
                    isLast={isLast && !busy}
                    analysis={latestCompleteAnalysis(conv)}
                    onSuggestion={(q) => askQuestion(q)}
                    onDownload={() => download()}
                    onRegenerate={async () => {
                      setAsking(true)
                      try {
                        await wf.ask(conv, m.question, { view, variant: (m.variant || 0) + 1, replaceId: m.id })
                      } finally {
                        setAsking(false)
                      }
                    }}
                  />
                )
              })}
              {asking && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>
          </div>
          <div className="shrink-0 px-3 pb-3 sm:px-6">
            <div className="mx-auto w-full max-w-[860px]">
              {composer}
              <p className="mt-2 text-center text-[11px] text-faint">MedInteract AI can be wrong. Demo results are not clinically verified — always consult a healthcare professional.</p>
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-bg/85 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-accent px-10 py-8 text-center">
              <Upload className="size-7 text-accent" />
              <p className="text-sm font-medium">Drop your prescription here</p>
              <p className="text-xs text-muted">PDF, DOCX, TXT, JPG, PNG or WEBP · up to 10 MB</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CameraModal open={!!camera} mode={camera || 'camera'} onClose={() => setCamera(null)} onCapture={(f) => addFiles([f])} />
    </div>
  )
}
