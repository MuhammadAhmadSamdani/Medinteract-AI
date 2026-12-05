import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpenText, ChevronRight, ClipboardPlus, Download, FileText, FlaskConical, Menu, ScanLine, Timer, Upload } from 'lucide-react'
import { Composer } from '../components/composer/Composer'
import { ViewSelector } from '../components/composer/ViewSelector'
import { CameraModal } from '../components/camera/CameraModal'
import { AnalysisMessage } from '../components/analysis/AnalysisMessage'
import { CaseSource, DashboardHero, DemoNote, IntakeGuide, ReportEvidence, statusLabel } from '../components/analysis/WorkspacePanels'
import { UserMessage, AssistantTextMessage, TypingIndicator, Suggestions } from '../components/chat/Messages'
import { IconButton } from '../components/ui'
import { useHistory } from '../context/HistoryContext'
import { useSettings } from '../context/ThemeProvider'
import { useUI } from '../context/UIContext'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { useAnalysisWorkflow, latestCompleteAnalysis } from '../features/useAnalysisWorkflow'
import { DEFAULT_SUGGESTIONS } from '../services/ragService'
import { downloadPdfReport, printReport } from '../services/reportService'
import { DEMO_BACKEND, USE_MOCK } from '../services/config'
import { validateFile, resolveType, MAX_ATTACHMENTS } from '../utils/files'
import { renderSamplePrescription } from '../utils/sampleImage'
import { uid } from '../utils'

function TopBar({ conv, temporary, onToggleTemporary, onDownload }) {
  const { setMobileSidebar } = useUI()
  return (
    <header className="workspace-topbar">
      <IconButton label="Open sidebar" icon={Menu} className="md:hidden" onClick={() => setMobileSidebar(true)} />
      <div className="workspace-breadcrumb">
        <Link to="/">Workspace</Link><ChevronRight size={14} />
        <span>{conv ? 'Case review' : 'New analysis'}</span>
      </div>
      <div className="workspace-top-actions">
        {(USE_MOCK || DEMO_BACKEND) && <span className="workspace-demo-label"><FlaskConical size={14} /> <span>Demo mode</span></span>}
        {latestCompleteAnalysis(conv) && <IconButton label="Download report (PDF)" icon={Download} onClick={onDownload} />}
        {(!conv || temporary) && (
          <button
            type="button"
            className="work-button work-button-outline"
            aria-label="Temporary analysis"
            aria-pressed={temporary}
            onClick={onToggleTemporary}
          >
            <Timer size={16} /><span className="hidden sm:inline">Temporary</span>
          </button>
        )}
      </div>
    </header>
  )
}

function CaseTabs({ tab, followUpAvailable, onChange }) {
  const items = [
    { id: 'review', label: 'Review', icon: FileText },
    { id: 'questions', label: 'Follow-up', icon: BookOpenText, disabled: !followUpAvailable },
    { id: 'intake', label: 'Add prescription', icon: ClipboardPlus },
  ]
  return (
    <nav aria-label="Case sections" className="case-tabs">
      {items.map(({ id, label, icon: Icon, disabled }) => (
        <button key={id} type="button" disabled={disabled} aria-pressed={id === tab} onClick={() => onChange(id)}>
          <Icon size={17} /> {label}
        </button>
      ))}
    </nav>
  )
}

function Intake({ composer }) {
  return (
    <section className="work-card intake-card" aria-labelledby="intake-heading">
      <header className="intake-header">
        <span className="work-heading-icon"><ScanLine size={22} strokeWidth={1.8} /></span>
        <div><h2 id="intake-heading">Prescription intake</h2><p>Add up to {MAX_ATTACHMENTS} files or enter medicine names below.</p></div>
      </header>
      {composer}
    </section>
  )
}

export default function Workspace({ temporary = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const history = useHistory()
  const { settings } = useSettings()
  const toast = useToast()
  const { user } = useAuth()
  const wf = useAnalysisWorkflow()
  const [tempId, setTempId] = useState(null)
  const [draftView, setDraftView] = useState(settings.defaultView)
  const [text, setText] = useState('')
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState([])
  const [camera, setCamera] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [asking, setAsking] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [tab, setTab] = useState('review')
  const [selectedId, setSelectedId] = useState(null)
  const scrollRef = useRef(null)
  const bottomRef = useRef(null)
  const dragDepth = useRef(0)
  const pendingCount = useRef(0)
  const conv = temporary ? (tempId ? history.get(tempId) : null) : id ? history.get(id) : null
  const view = conv?.view || draftView

  useEffect(() => {
    if (!temporary && history.temporaryConversations.length) history.clearTemporary()
  }, [temporary, history])

  useEffect(() => {
    if (temporary) setTempId(null)
  }, [temporary, location.key])

  useEffect(() => {
    setText('')
    setQuestion('')
    setSelectedId(null)
    setTab('review')
    setPending((files) => {
      files.forEach((item) => URL.revokeObjectURL(item.url))
      return []
    })
  }, [id, temporary])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [id, selectedId, tab])

  useEffect(() => {
    if (tab === 'questions') bottomRef.current?.scrollIntoView({ block: 'nearest' })
  }, [conv?.messages.length, asking, tab])

  pendingCount.current = pending.length
  const addFiles = useCallback((list) => {
    const accepted = []
    for (const file of list) {
      const error = validateFile(file)
      if (error) {
        toast.error(error)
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
      setPending((current) => [...current, ...accepted])
      setTab('intake')
    }
  }, [toast])

  const removeFile = (fileId) => {
    const file = pending.find((item) => item.id === fileId)
    if (file) URL.revokeObjectURL(file.url)
    setPending((current) => current.filter((item) => item.id !== fileId))
  }

  if (!temporary && id && !conv) return <Navigate to="/" replace />
  if (!temporary && !id && settings.temporaryByDefault && location.state?.fromToggle !== true) return <Navigate to="/temporary" replace />

  const running = wf.isRunning(conv)
  const busy = running || asking || submitting
  const messages = conv?.messages || []
  const reports = messages.filter((message) => message.kind === 'analysis')
  const selectedReport = reports.find((report) => report.id === selectedId) || reports.at(-1)
  const reportAnalysis = selectedReport?.analysis
  const source = messages.find((message) => message.id === selectedReport?.sourceMessageId)
  const report = latestCompleteAnalysis(conv)
  const sourceIds = new Set(reports.map((item) => item.sourceMessageId))
  const followUp = messages.filter((message) => message.kind !== 'analysis' && !sourceIds.has(message.id))
  const empty = messages.length === 0
  const activeTab = tab === 'questions' && !report && !followUp.length ? 'review' : tab
  const setView = (value) => conv ? history.update(conv.id, (c) => ({ ...c, view: value }), { touch: false }) : setDraftView(value)

  async function ask(value, message) {
    if (!conv || busy || !value.trim()) return
    setAsking(true)
    setQuestion('')
    try {
      await wf.ask(conv, value.trim(), { view, variant: message ? (message.variant || 0) + 1 : 0, replaceId: message?.id })
    } catch (error) {
      setQuestion(value)
      toast.error(error.message)
    } finally {
      setAsking(false)
    }
  }

  async function submitPrescription() {
    const enteredText = text.trim()
    const fileObjects = pending.map((item) => item.file)
    if (busy || (!enteredText && !fileObjects.length)) return
    setSubmitting(true)
    try {
      const attachments = await history.storeAttachments(fileObjects, { temporary: conv?.temporary ?? temporary })
      const current = conv || history.create({ temporary, view })
      if (!conv) {
        if (temporary) setTempId(current.id)
        else navigate(`/c/${current.id}`)
      }
      pending.forEach((item) => URL.revokeObjectURL(item.url))
      setPending([])
      setText('')
      setSelectedId(null)
      setTab('review')
      void wf.startAnalysis(current.id, { text: enteredText, attachments, fileObjects })
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function attachSample(sampleId) {
    try {
      addFiles([await renderSamplePrescription(sampleId)])
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function download(analysis) {
    try {
      await downloadPdfReport(conv, analysis)
    } catch (error) {
      toast.error(error.message)
    }
  }

  function print(analysis) {
    try {
      printReport(conv, analysis)
    } catch (error) {
      toast.error(error.message)
    }
  }

  function openReport() {
    const latest = reports.findLast((item) => item.analysis.status === 'complete')
    setSelectedId(latest?.id || null)
    setTab('review')
  }

  const showIntake = empty || activeTab === 'intake'
  const composer = <Composer text={text} onTextChange={setText} files={pending}
    onAddFiles={addFiles} onRemoveFile={removeFile} onSubmit={submitPrescription}
    onStop={running ? () => wf.stop(conv.id) : undefined} busy={busy} view={view}
    onViewChange={setView} onScan={() => setCamera('scan')} onCamera={() => setCamera('camera')} />

  return (
    <div
      className="workspace-screen"
      onDragEnter={(event) => {
        if (![...event.dataTransfer.types].includes('Files')) return
        dragDepth.current++
        setDragging(true)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1)
        if (!dragDepth.current) setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        dragDepth.current = 0
        setDragging(false)
        if (event.dataTransfer.files?.length) addFiles([...event.dataTransfer.files])
      }}
    >
      <TopBar conv={conv} temporary={temporary} onDownload={() => download()}
        onToggleTemporary={() => navigate(temporary ? '/' : '/temporary', { state: { fromToggle: true } })} />
      <div ref={scrollRef} className="workspace-scroll scroll-thin">
        <div className="workspace-container">
          {empty ? (
            <DashboardHero name={user?.name} conversations={history.conversations} temporary={temporary} />
          ) : (
            <div className="workspace-page-heading">
              <div>
                <h1 className="case-title">{temporary ? 'Temporary case' : conv.title}</h1>
                <p>Review the submitted prescription and its interaction findings.</p>
              </div>
              <ViewSelector value={view} onChange={setView} side="bottom" />
            </div>
          )}
          {temporary && !empty && <div className="workspace-temporary" role="status"><Timer size={16} /> This case will not be saved to your history.</div>}
          {!empty && <CaseTabs tab={activeTab} followUpAvailable={Boolean(report || followUp.length)} onChange={setTab} />}

          <div className="workspace-grid">
            {showIntake ? (
              <>
                <div className="min-w-0 space-y-4"><Intake composer={composer} /><DemoNote /></div>
                <IntakeGuide onSample={attachSample} busy={busy} />
              </>
            ) : activeTab === 'questions' ? (
              <>
                <section className="work-card work-card-pad min-w-0" aria-labelledby="follow-up-heading">
                  <header className="follow-up-header">
                    <span className="work-heading-icon"><BookOpenText size={21} /></span>
                    <div><h2 id="follow-up-heading" className="work-card-heading">Questions about the latest report</h2><p className="work-card-description">Ask about medicines, flagged pairs or the evidence in the report.</p></div>
                  </header>
                  <div className="follow-up-records" aria-live="polite">
                    {followUp.map((message, index) => message.role === 'user'
                      ? <UserMessage key={message.id} msg={message} />
                      : <AssistantTextMessage key={message.id} msg={message} analysis={report}
                          isLast={index === followUp.length - 1 && !busy} onSuggestion={ask}
                          onDownload={() => download(report)}
                          onRegenerate={() => ask(message.question || '', message)} />)}
                    {asking && <TypingIndicator />}
                    <div ref={bottomRef} />
                  </div>
                  {!followUp.length && !asking && <Suggestions items={DEFAULT_SUGGESTIONS} onPick={(value) => ask(value)} />}
                  <div className="follow-up-composer">
                    <Composer followUp text={question} onTextChange={setQuestion} busy={busy || !report} onSubmit={() => ask(question)} />
                  </div>
                </section>
                <ReportEvidence analysis={report} onOpenReport={openReport} />
              </>
            ) : (
              <>
                <section className="work-card work-card-pad min-w-0" aria-labelledby="case-review">
                  <div className="report-board-header">
                    <h2 className="work-card-heading" id="case-review">Prescription review</h2>
                    {reportAnalysis && <span className="case-status" data-status={reportAnalysis.status}>{statusLabel[reportAnalysis.status] || 'Prescription'}</span>}
                  </div>
                  {reportAnalysis ? (
                    <AnalysisMessage
                      key={selectedReport.id}
                      analysis={reportAnalysis}
                      view={view}
                      busy={busy}
                      onConfirm={(medicines) => wf.confirmMedicines(conv.id, selectedReport.id, medicines)}
                      onEdit={() => wf.editMedicines(conv.id, selectedReport.id)}
                      onRetry={() => wf.retry(conv, selectedReport)}
                      onDownload={() => download(reportAnalysis)}
                      onPrint={() => print(reportAnalysis)}
                    />
                  ) : <p className="work-card-description">Add a prescription to start the review.</p>}
                  {running && <button type="button" className="work-button work-button-outline mt-4" onClick={() => wf.stop(conv.id)}>Stop analysis</button>}
                </section>
                <CaseSource source={source} records={reports} activeId={selectedReport?.id} onSelect={setSelectedId} />
              </>
            )}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {dragging && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="workspace-drag-overlay">
            <div><Upload size={26} /><strong>Drop your prescription here</strong><span>PDF, DOCX, TXT or image · Up to 10 MB each</span></div>
          </motion.div>
        )}
      </AnimatePresence>
      <CameraModal open={!!camera} mode={camera || 'camera'} onClose={() => setCamera(null)} onCapture={(file) => addFiles([file])} />
    </div>
  )
}
