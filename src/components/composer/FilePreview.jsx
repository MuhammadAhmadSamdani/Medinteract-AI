import { X, FileText, FileType2, File as FileIcon } from 'lucide-react'
import { formatBytes, cn } from '../../utils'
import { fileLabel } from '../../utils/files'
import { useAttachmentUrl } from '../../hooks'

const docIcon = (type) => (type === 'application/pdf' ? FileType2 : type === 'text/plain' ? FileText : FileIcon)

/** Preview chip for a file that is about to be submitted. */
export function PendingFilePreview({ item, onRemove }) {
  const { file, url, type } = item
  const isImg = type.startsWith('image/')
  const Icon = docIcon(type)
  return (
    <div className="group relative flex items-center gap-2.5 rounded-xl border border-line bg-surface p-1.5 pr-3">
      {isImg ? (
        <img src={url} alt="" className="size-11 rounded-lg object-cover" />
      ) : (
        <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-on-accent">
          <Icon className="size-5" />
        </span>
      )}
      <div className="min-w-0 max-w-[160px]">
        <div className="truncate text-[13px] font-medium" title={file.name}>
          {file.name}
        </div>
        <div className="text-xs text-muted">
          {fileLabel(type)} · {formatBytes(file.size)}
        </div>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full border border-line bg-fg text-bg opacity-90 shadow hover:opacity-100"
      >
        <X className="size-3" />
      </button>
    </div>
  )
}

/** Preview of a stored attachment inside a sent message. */
export function AttachmentPreview({ att, large }) {
  const { url, missing } = useAttachmentUrl(att.id)
  const Icon = docIcon(att.type)
  if (att.kind === 'image')
    return (
      <a
        href={url || undefined}
        target="_blank"
        rel="noreferrer"
        className={cn('block overflow-hidden rounded-2xl border border-line bg-subtle', large ? 'h-56 w-44' : 'h-40 w-32')}
        title={att.name}
      >
        {url ? (
          <img src={url} alt={att.name} className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center p-2 text-center text-xs text-faint">{missing ? 'File not available' : ''}</div>
        )}
      </a>
    )
  return (
    <a
      href={url || undefined}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-2 pr-4"
      title={missing ? 'File no longer available in this browser' : `Open ${att.name}`}
    >
      <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-on-accent">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block max-w-[200px] truncate text-[13px] font-medium">{att.name}</span>
        <span className="block text-xs text-muted">
          {fileLabel(att.type)} · {formatBytes(att.size)}
          {missing && ' · unavailable'}
        </span>
      </span>
    </a>
  )
}
