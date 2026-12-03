import { useRef } from 'react'
import { Plus, FileUp, ImageUp, ScanLine, Camera } from 'lucide-react'
import { Dropdown, MenuItem, Tooltip } from '../ui'
import { DOCUMENT_ACCEPT, IMAGE_ACCEPT } from '../../utils/files'

export function AttachmentMenu({ onFiles, onScan, onCamera, disabled }) {
  const docInput = useRef(null)
  const imgInput = useRef(null)

  const handle = (e) => {
    onFiles([...e.target.files])
    e.target.value = ''
  }

  return (
    <>
      <input ref={docInput} type="file" accept={DOCUMENT_ACCEPT} multiple hidden onChange={handle} />
      <input ref={imgInput} type="file" accept={IMAGE_ACCEPT} multiple hidden onChange={handle} />
      <Dropdown
        side="top"
        align="start"
        className="w-60"
        trigger={({ toggle, open }) => (
          <Tooltip label="Add files" side="top">
            <button
              type="button"
              onClick={toggle}
              disabled={disabled}
              aria-label="Add attachment"
              aria-haspopup="menu"
              aria-expanded={open}
              className="flex size-9 items-center justify-center rounded-full text-fg transition-colors hover:bg-hover disabled:opacity-40"
            >
              <Plus className="size-5" />
            </button>
          </Tooltip>
        )}
      >
        <MenuItem icon={FileUp} hint="PDF, DOCX, TXT" onClick={() => docInput.current.click()}>
          Upload Document
        </MenuItem>
        <MenuItem icon={ImageUp} hint="JPG, PNG, WEBP" onClick={() => imgInput.current.click()}>
          Upload Image
        </MenuItem>
        <MenuItem icon={ScanLine} onClick={onScan}>
          Scan Prescription
        </MenuItem>
        <MenuItem icon={Camera} onClick={onCamera}>
          Open Camera
        </MenuItem>
      </Dropdown>
    </>
  )
}
