import { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpenText, Copy, Check, RefreshCw, ChevronDown, Download, FlaskConical, MessageSquareText } from 'lucide-react'
import { AttachmentPreview } from '../composer/FilePreview'
import { IconButton, Skeleton } from '../ui'
import { InteractionGraph } from '../analysis/InteractionGraph'
import { cn } from '../../utils'

function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  )
}

/** Minimal markdown: paragraphs, "- " bullet lists and **bold**. */
export function RichText({ text }) {
  const blocks = text.split(/\n{2,}/)
  return (
    <div className="space-y-3 text-[15px] leading-7">
      {blocks.map((b, i) => {
        const lines = b.split('\n')
        if (lines.every((l) => l.startsWith('- ')))
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 marker:text-faint">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.slice(2))}</li>
              ))}
            </ul>
          )
        return (
          <p key={i} className="whitespace-pre-line">
            {inline(b)}
          </p>
        )
      })}
    </div>
  )
}

export function UserMessage({ msg }) {
  return (
    <motion.article initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="case-question">
      <h3><MessageSquareText size={15} /> Question</h3>
      {msg.attachments?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {msg.attachments.map((a) => (
            <AttachmentPreview key={a.id} att={a} large={msg.attachments.length === 1} />
          ))}
        </div>
      )}
      {msg.text && <p className="whitespace-pre-wrap text-[15px] leading-6">{msg.text}</p>}
    </motion.article>
  )
}

function AssistantShell({ children, className }) {
  return (
    <motion.article initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn('case-answer', className)}>
      <h3><BookOpenText size={16} /> Report explanation</h3>
      <div className="min-w-0 flex-1">{children}</div>
    </motion.article>
  )
}

export function TypingIndicator() {
  return (
    <AssistantShell>
      <div className="space-y-2 pt-1.5">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </AssistantShell>
  )
}

export function AssistantTextMessage({ msg, analysis, onRegenerate, onSuggestion, onDownload, isLast }) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(msg.content + (msg.details ? `\n\n${msg.details}` : ''))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }
  return (
    <AssistantShell>
      {msg.mock && (
        <span className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-faint">
          <FlaskConical className="size-3" /> Demo response · template, not AI-generated
        </span>
      )}
      <RichText text={msg.content} />
      {msg.showGraph && analysis && (
        <div className="mt-4">
          <InteractionGraph analysis={analysis} height={340} />
        </div>
      )}
      {msg.details && (
        <div className="mt-3">
          <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="inline-flex items-center gap-1 text-[13px] font-medium text-accent-text hover:underline">
            {expanded ? 'Hide detailed explanation' : 'Expand detailed explanation'}
            <ChevronDown className={cn('size-3.5 transition-transform', expanded && 'rotate-180')} />
          </button>
          {expanded && <p className="mt-2 whitespace-pre-line rounded-xl bg-subtle px-3.5 py-3 text-[13px] leading-relaxed text-muted">{msg.details}</p>}
        </div>
      )}
      <div className="mt-2 flex items-center gap-0.5 text-muted">
        <IconButton size="sm" label={copied ? 'Copied' : 'Copy response'} icon={copied ? Check : Copy} onClick={copy} tooltipSide="bottom" />
        {onRegenerate && <IconButton size="sm" label="Regenerate demo response" icon={RefreshCw} onClick={onRegenerate} />}
        {analysis && <IconButton size="sm" label="Download analysis report" icon={Download} onClick={onDownload} />}
      </div>
      {isLast && msg.suggestions?.length > 0 && <Suggestions items={msg.suggestions} onPick={onSuggestion} />}
    </AssistantShell>
  )
}

export function Suggestions({ items, onPick, className }) {
  return (
    <div className={cn('mt-3 flex flex-wrap gap-2', className)}>
      {items.map((s) => (
        <button key={s} type="button" onClick={() => onPick(s)} className="work-button work-button-outline">
          {s}
        </button>
      ))}
    </div>
  )
}
