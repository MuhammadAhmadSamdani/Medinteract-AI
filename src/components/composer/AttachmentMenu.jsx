import { useRef } from 'react'
import { Camera, FileUp, ScanLine } from 'lucide-react'
import { DOCUMENT_ACCEPT, IMAGE_ACCEPT } from '../../utils/files'

export function AttachmentMenu({ onFiles, onScan, onCamera, disabled }) {
  const input = useRef(null)

  return (
    <div className="intake-drop">
      <input
        ref={input}
        type="file"
        accept={DOCUMENT_ACCEPT + ',' + IMAGE_ACCEPT}
        multiple
        hidden
        onChange={(event) => {
          onFiles([...event.target.files])
          event.target.value = ''
        }}
      />
      <span className="intake-document" aria-hidden="true"><FileUp size={23} strokeWidth={1.7} /></span>
      <div className="min-w-0">
        <p className="intake-drop-title">Drop a prescription here</p>
        <p className="intake-formats">PDF, DOCX, TXT or image · Up to 10 MB each</p>
        <div className="intake-file-actions">
          <button type="button" className="work-button work-button-outline" disabled={disabled} onClick={() => input.current?.click()}>
            Browse files
          </button>
          <button type="button" className="work-button work-button-quiet" disabled={disabled} onClick={onScan}>
            <ScanLine size={16} /> Scan
          </button>
          <button type="button" className="work-button work-button-quiet" disabled={disabled} onClick={onCamera}>
            <Camera size={16} /> Camera
          </button>
        </div>
      </div>
    </div>
  )
}
