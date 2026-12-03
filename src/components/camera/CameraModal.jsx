// Camera capture + prescription scanner (MediaDevices API).
// mode="camera": capture → retake/attach.  mode="scan": alignment frame → crop/rotate/brightness → confirm.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, RefreshCw, SwitchCamera, Check, RotateCw, RotateCcw, ImageUp, CameraOff, SunMedium, Crop } from 'lucide-react'
import { Modal, Button, IconButton, Spinner } from '../ui'
import { IMAGE_ACCEPT } from '../../utils/files'

const errorMessage = (err) => {
  if (!navigator.mediaDevices?.getUserMedia) return 'Camera access is not supported in this browser. You can upload an image instead.'
  if (!window.isSecureContext) return 'The camera needs a secure (HTTPS or localhost) connection. You can upload an image instead.'
  switch (err?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Camera permission was denied. Allow camera access in your browser settings, or upload an image instead.'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'No camera was found on this device. You can upload an image instead.'
    case 'NotReadableError':
      return 'The camera is being used by another application.'
    default:
      return 'The camera could not be started. You can upload an image instead.'
  }
}

function useCamera(active) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [facing, setFacing] = useState('environment')
  const [status, setStatus] = useState('idle') // idle | starting | live | error
  const [error, setError] = useState('')
  const [canSwitch, setCanSwitch] = useState(false)

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  useEffect(() => {
    if (!active) return stop
    let cancelled = false
    const start = async () => {
      setStatus('starting')
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
        setError(errorMessage())
        setStatus('error')
        return
      }
      try {
        stop()
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
        if (cancelled) return stream.getTracks().forEach((t) => t.stop())
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
        const devices = await navigator.mediaDevices.enumerateDevices()
        setCanSwitch(devices.filter((d) => d.kind === 'videoinput').length > 1)
        setStatus('live')
      } catch (e) {
        if (!cancelled) {
          setError(errorMessage(e))
          setStatus('error')
        }
      }
    }
    start()
    return () => {
      cancelled = true
      stop()
    }
  }, [active, facing, stop])

  const capture = () => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return null
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    c.getContext('2d').drawImage(v, 0, 0)
    return c
  }

  return { videoRef, status, error, canSwitch, switchCamera: () => setFacing((f) => (f === 'user' ? 'environment' : 'user')), capture, stop }
}

const loadImage = (src) =>
  new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })

function ScanEditor({ source, onBack, onConfirm, backLabel }) {
  const canvas = useRef(null)
  const [img, setImg] = useState(null)
  const [rotation, setRotation] = useState(0)
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(110)
  const [crop, setCrop] = useState({ top: 0, right: 0, bottom: 0, left: 0 })

  useEffect(() => {
    loadImage(source).then(setImg)
  }, [source])

  useEffect(() => {
    if (!img || !canvas.current) return
    const rot = ((rotation % 360) + 360) % 360
    const swap = rot === 90 || rot === 270
    const rw = swap ? img.height : img.width
    const rh = swap ? img.width : img.height
    const tmp = document.createElement('canvas')
    tmp.width = rw
    tmp.height = rh
    const t = tmp.getContext('2d')
    t.translate(rw / 2, rh / 2)
    t.rotate((rot * Math.PI) / 180)
    t.drawImage(img, -img.width / 2, -img.height / 2)
    const sx = (crop.left / 100) * rw
    const sy = (crop.top / 100) * rh
    const sw = rw * (1 - (crop.left + crop.right) / 100)
    const sh = rh * (1 - (crop.top + crop.bottom) / 100)
    const scale = Math.min(1, 1600 / Math.max(sw, sh))
    const c = canvas.current
    c.width = Math.round(sw * scale)
    c.height = Math.round(sh * scale)
    const g = c.getContext('2d')
    g.filter = `brightness(${brightness}%) contrast(${contrast}%)`
    g.drawImage(tmp, sx, sy, sw, sh, 0, 0, c.width, c.height)
  }, [img, rotation, brightness, contrast, crop])

  const slider = (label, value, onChange, min, max, suffix = '%') => (
    <label className="block">
      <span className="flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span>
          {value}
          {suffix}
        </span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="mt-1 w-full accent-[var(--app-accent)]" />
    </label>
  )

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_240px]">
      <div className="flex min-h-[300px] items-center justify-center rounded-xl bg-subtle p-3">
        {img ? <canvas ref={canvas} className="max-h-[52vh] max-w-full rounded-md shadow" /> : <Spinner />}
      </div>
      <div className="space-y-4">
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[13px] font-medium">
            <RotateCw className="size-4" /> Rotate
          </div>
          <div className="flex gap-2">
            <Button size="sm" icon={RotateCcw} onClick={() => setRotation((r) => r - 90)}>
              Left
            </Button>
            <Button size="sm" icon={RotateCw} onClick={() => setRotation((r) => r + 90)}>
              Right
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[13px] font-medium">
            <Crop className="size-4" /> Crop edges
          </div>
          {["top", "bottom", "left", "right"].map((k) => (
            <div key={k}>{slider(k[0].toUpperCase() + k.slice(1), crop[k], (v) => setCrop((c) => ({ ...c, [k]: v })), 0, 40)}</div>
          ))}
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[13px] font-medium">
            <SunMedium className="size-4" /> Adjust
          </div>
          {slider('Brightness', brightness, setBrightness, 50, 160)}
          {slider('Contrast', contrast, setContrast, 60, 180)}
        </div>
        <div className="flex gap-2 pt-1">
          <Button size="sm" onClick={onBack}>
            {backLabel}
          </Button>
          <Button
            size="sm"
            variant="accent"
            icon={Check}
            onClick={() =>
              canvas.current.toBlob((b) => onConfirm(new File([b], `scanned-prescription-${Date.now()}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', 0.9)
            }
          >
            Confirm scan
          </Button>
        </div>
      </div>
    </div>
  )
}

export function CameraModal({ open, mode = 'camera', onClose, onCapture }) {
  const [shot, setShot] = useState(null) // dataURL
  const fileInput = useRef(null)
  const cam = useCamera(open && !shot)
  const isScan = mode === 'scan'

  useEffect(() => {
    if (!open) setShot(null)
  }, [open])

  const take = () => {
    const c = cam.capture()
    if (c) setShot(c.toDataURL('image/jpeg', 0.92))
  }

  const confirmPhoto = async () => {
    const blob = await (await fetch(shot)).blob()
    onCapture(new File([blob], `camera-capture-${Date.now()}.jpg`, { type: 'image/jpeg' }))
    onClose()
  }

  const pickFile = (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const reader = new FileReader()
    reader.onload = () => setShot(reader.result)
    reader.readAsDataURL(f)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size={isScan && shot ? 'xl' : 'lg'}
      title={isScan ? 'Scan prescription' : 'Camera'}
      description={isScan ? 'Align the prescription inside the frame, then capture. You can crop, rotate and adjust it before attaching.' : 'Capture a photo of the prescription.'}
    >
      <input ref={fileInput} type="file" accept={IMAGE_ACCEPT} hidden onChange={pickFile} />
      {isScan && shot ? (
        <ScanEditor
          source={shot}
          backLabel="Retake"
          onBack={() => setShot(null)}
          onConfirm={(file) => {
            onCapture(file)
            onClose()
          }}
        />
      ) : shot ? (
        <div className="space-y-4">
          <img src={shot} alt="Captured" className="max-h-[55vh] w-full rounded-xl bg-black object-contain" />
          <div className="flex justify-end gap-2">
            <Button icon={RefreshCw} onClick={() => setShot(null)}>
              Retake photo
            </Button>
            <Button variant="accent" icon={Check} onClick={confirmPhoto}>
              Confirm & attach
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-black">
            <video ref={cam.videoRef} playsInline muted className="size-full object-cover" />
            {cam.status === 'starting' && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-white/80">
                <Spinner className="mr-2" /> Starting camera…
              </div>
            )}
            {cam.status === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-sm text-white/85">
                <CameraOff className="size-8 text-white/60" />
                <p className="max-w-sm">{cam.error}</p>
              </div>
            )}
            {isScan && cam.status === 'live' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative h-[86%] aspect-[1/1.3] rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]">
                  {['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'left-0 bottom-0 border-l-2 border-b-2', 'right-0 bottom-0 border-r-2 border-b-2'].map((c) => (
                    <span key={c} className={`absolute size-7 rounded-sm border-white ${c}`} />
                  ))}
                  <span className="absolute inset-x-0 -bottom-7 text-center text-xs text-white/85">Fit the prescription inside the frame</span>
                </div>
              </div>
            )}
            {cam.canSwitch && cam.status === 'live' && (
              <IconButton label="Switch camera" icon={SwitchCamera} onClick={cam.switchCamera} className="absolute right-3 top-3 bg-black/40 text-white hover:bg-black/60 hover:text-white" />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" icon={ImageUp} onClick={() => fileInput.current.click()}>
              {isScan ? 'Use an existing image' : 'Upload image instead'}
            </Button>
            <Button variant="accent" icon={Camera} onClick={take} disabled={cam.status !== 'live'}>
              Capture photo
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
