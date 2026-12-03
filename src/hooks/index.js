import { useEffect, useLayoutEffect, useState } from 'react'
import { files } from '../services/storage'

export function useClickOutside(refs, handler, active = true) {
  useEffect(() => {
    if (!active) return
    const on = (e) => {
      const list = Array.isArray(refs) ? refs : [refs]
      if (list.every((r) => r.current && !r.current.contains(e.target))) handler(e)
    }
    document.addEventListener('mousedown', on)
    document.addEventListener('touchstart', on)
    return () => {
      document.removeEventListener('mousedown', on)
      document.removeEventListener('touchstart', on)
    }
  }, [refs, handler, active])
}

export function useMediaQuery(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = (e) => setMatch(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

export function useAutoResize(ref, value, max = 220) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, max)}px`
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden'
  }, [ref, value, max])
}

/** Object URL for a stored attachment (memory for temporary files, IndexedDB otherwise). */
export function useAttachmentUrl(id) {
  const [url, setUrl] = useState(null)
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    let revoked = false
    let objectUrl
    files.get(id).then((blob) => {
      if (revoked) return
      if (!blob) return setMissing(true)
      objectUrl = URL.createObjectURL(blob)
      setUrl(objectUrl)
    })
    return () => {
      revoked = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [id])
  return { url, missing }
}

/** Re-render when demo database collections change (admin edits). */
export function useCollection(collection) {
  const [items, setItems] = useState(() => collection.all())
  useEffect(() => {
    const on = () => setItems(collection.all())
    window.addEventListener('medinteract:data', on)
    window.addEventListener('storage', on)
    return () => {
      window.removeEventListener('medinteract:data', on)
      window.removeEventListener('storage', on)
    }
  }, [collection])
  return items
}
