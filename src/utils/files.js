export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB
export const MAX_ATTACHMENTS = 5

export const DOCUMENT_TYPES = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'text/plain': 'TXT',
}
export const IMAGE_TYPES = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WEBP',
}

const EXT_MAP = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}

export const DOCUMENT_ACCEPT = '.pdf,.docx,.txt'
export const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp'

export const extOf = (name = '') => (name.includes('.') ? name.split('.').pop().toLowerCase() : '')

/** Resolve a reliable MIME type (some browsers leave file.type empty for DOCX). */
export const resolveType = (file) => file.type || EXT_MAP[extOf(file.name)] || ''

export const isImage = (type) => type in IMAGE_TYPES

export const validateFile = (file) => {
  const type = resolveType(file)
  if (!(type in DOCUMENT_TYPES) && !(type in IMAGE_TYPES)) {
    return `“${file.name}” is not a supported file type. Use PDF, DOCX, TXT, JPG, PNG or WEBP.`
  }
  if (file.size > MAX_FILE_SIZE) {
    return `“${file.name}” is larger than 10 MB. Please upload a smaller file.`
  }
  if (file.size === 0) return `“${file.name}” is empty.`
  return null
}

export const fileLabel = (type) => DOCUMENT_TYPES[type] || IMAGE_TYPES[type] || 'File'
