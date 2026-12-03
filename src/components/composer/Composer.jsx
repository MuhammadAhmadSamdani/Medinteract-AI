import { useRef } from 'react'
import { ArrowUp, Square } from 'lucide-react'
import { AttachmentMenu } from './AttachmentMenu'
import { ViewSelector } from './ViewSelector'
import { PendingFilePreview } from './FilePreview'
import { Tooltip } from '../ui'
import { useAutoResize } from '../../hooks'
import { cn } from '../../utils'

export function Composer({
  text,
  onTextChange,
  files,
  onAddFiles,
  onRemoveFile,
  onSubmit,
  onStop,
  busy,
  view,
  onViewChange,
  onScan,
  onCamera,
  placeholder = 'Upload a prescription or enter medicine names...',
  autoFocus,
}) {
  const ref = useRef(null)
  useAutoResize(ref, text)
  const canSend = !busy && (text.trim().length > 0 || files.length > 0)

  const submit = () => {
    if (canSend) onSubmit()
  }

  return (
    <div className="w-full">
      <div
        className={cn(
          'rounded-[26px] border border-line bg-surface p-2 shadow-soft transition-colors focus-within:border-line-strong dark:bg-subtle',
        )}
      >
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 px-1.5 pb-1 pt-1.5">
            {files.map((f) => (
              <PendingFilePreview key={f.id} item={f} onRemove={() => onRemoveFile(f.id)} />
            ))}
          </div>
        )}
        <label htmlFor="composer-input" className="sr-only">
          Prescription text or question
        </label>
        <textarea
          id="composer-input"
          ref={ref}
          rows={1}
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              submit()
            }
          }}
          onPaste={(e) => {
            const pasted = [...e.clipboardData.items].filter((i) => i.kind === 'file').map((i) => i.getAsFile()).filter(Boolean)
            if (pasted.length) {
              e.preventDefault()
              onAddFiles(
                pasted.map((f) => (f.name && f.name !== 'image.png' ? f : new File([f], `pasted-image-${Date.now()}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: f.type }))),
              )
            }
          }}
          placeholder={placeholder}
          className="scroll-thin block max-h-[220px] w-full resize-none bg-transparent px-3 py-2.5 text-[15px] leading-6 outline-none placeholder:text-faint focus-visible:outline-none"
        />
        <div className="flex items-center gap-1 px-0.5">
          <AttachmentMenu onFiles={onAddFiles} onScan={onScan} onCamera={onCamera} disabled={busy} />
          <ViewSelector value={view} onChange={onViewChange} />
          <div className="flex-1" />
          {busy && onStop ? (
            <Tooltip label="Stop" side="top">
              <button onClick={onStop} aria-label="Stop analysis" className="flex size-9 items-center justify-center rounded-full bg-fg text-bg">
                <Square className="size-3.5 fill-current" />
              </button>
            </Tooltip>
          ) : (
            <Tooltip label={files.length ? 'Analyze' : 'Send'} side="top">
              <button
                onClick={submit}
                disabled={!canSend}
                aria-label={files.length ? 'Analyze prescription' : 'Send'}
                className="flex size-9 items-center justify-center rounded-full bg-fg text-bg transition-opacity disabled:opacity-25"
              >
                <ArrowUp className="size-[18px]" strokeWidth={2.4} />
              </button>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  )
}
