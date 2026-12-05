import { useRef } from 'react'
import { ClipboardCheck, MessageSquareText, Square } from 'lucide-react'
import { AttachmentMenu } from './AttachmentMenu'
import { ViewSelector } from './ViewSelector'
import { PendingFilePreview } from './FilePreview'
import { useAutoResize } from '../../hooks'

export function Composer({
  text, onTextChange, files = [], onAddFiles, onRemoveFile, onSubmit, onStop,
  busy, view, onViewChange, onScan, onCamera, followUp = false,
}) {
  const ref = useRef(null)
  useAutoResize(ref, text)
  const canSubmit = !busy && Boolean(text.trim() || files.length)
  const label = followUp ? 'Ask about the report' : 'Medicine names or prescription notes'
  const Icon = followUp ? MessageSquareText : ClipboardCheck

  function submit(event) {
    event.preventDefault()
    if (canSubmit) onSubmit()
  }

  function pasteFiles(event) {
    const pasted = [...event.clipboardData.files]
    if (!pasted.length) return
    event.preventDefault()
    onAddFiles(pasted)
  }

  return (
    <form className="workspace-composer" onSubmit={submit}>
      {!followUp && (
        <>
          <AttachmentMenu onFiles={onAddFiles} onScan={onScan} onCamera={onCamera} disabled={busy} />
          {files.length > 0 && (
            <div className="flex flex-wrap gap-3 py-1">
              {files.map((file) => (
                <PendingFilePreview key={file.id} item={file} onRemove={() => onRemoveFile(file.id)} />
              ))}
            </div>
          )}
        </>
      )}
      <div className="intake-text">
        <label htmlFor="composer-input">{label}</label>
        <textarea
          id="composer-input"
          ref={ref}
          rows={2}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event)
          }}
          onPaste={followUp ? undefined : pasteFiles}
          placeholder={followUp ? 'Which pair in this report was flagged?' : 'Enter medicine names or paste prescription text'}
          className="scroll-thin"
        />
      </div>
      <div className="composer-actions">
        {!followUp && <ViewSelector value={view} onChange={onViewChange} />}
        {busy && onStop ? (
          <button type="button" className="work-button work-button-outline" onClick={onStop}>
            <Square size={15} /> Stop analysis
          </button>
        ) : (
          <button type="submit" className="work-button work-button-primary" disabled={!canSubmit}>
            <Icon size={17} /> {followUp ? 'Send question' : 'Start analysis'}
          </button>
        )}
      </div>
    </form>
  )
}
