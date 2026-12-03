// DEMONSTRATION admin records (metadata only — no real files).

const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString()

export const SEED_DATASETS = [
  { id: 'ds-1', name: 'sample_interactions_v1', fileType: 'CSV', size: 482113, uploadedAt: daysAgo(12), category: 'Drug interactions', validation: 'valid', version: '1.0', hasFile: false },
  { id: 'ds-2', name: 'brand_generic_mapping', fileType: 'JSON', size: 210554, uploadedAt: daysAgo(6), category: 'Medicine mapping', validation: 'valid', version: '2.1', hasFile: false },
  { id: 'ds-3', name: 'prescription_ocr_samples', fileType: 'ZIP', size: 18342001, uploadedAt: daysAgo(3), category: 'OCR training', validation: 'pending', version: '0.3', hasFile: false },
]

export const SEED_MODELS = [
  { id: 'mdl-1', name: 'rx-ocr-base', type: 'OCR', version: '0.1.0', uploadedAt: daysAgo(10), size: 94371840, ext: '.onnx', description: 'Placeholder OCR model entry (metadata only).', validation: 'metadata-only', deployment: 'inactive', endpoint: '' },
  { id: 'mdl-2', name: 'med-ner-small', type: 'Medicine NER', version: '0.2.0', uploadedAt: daysAgo(4), size: 267386880, ext: '.safetensors', description: 'Placeholder medicine entity extraction model (metadata only).', validation: 'metadata-only', deployment: 'selected', endpoint: '' },
]

export const SEED_ACTIVITY = [
  { id: 'a1', at: daysAgo(3), text: 'Dataset "prescription_ocr_samples" uploaded (demo)' },
  { id: 'a2', at: daysAgo(4), text: 'Model "med-ner-small" selected for future deployment' },
  { id: 'a3', at: daysAgo(6), text: 'Dataset "brand_generic_mapping" validated' },
]
