// DEMONSTRATION DATA ONLY — sample brand-to-generic mapping records.
// These records are not clinically verified and must not be used for medical decisions.
// Replace with a verified medicine database via services/medicineMappingService.js.

const rec = (id, brand, generic, ingredients, strength, unit, form, category, aliases = []) => ({
  id,
  brand,
  generic,
  ingredients,
  strength,
  unit,
  form,
  category,
  manufacturer: 'Sample record (demo)',
  reference: null,
  verification: 'demo',
  aliases,
})

export const SEED_MEDICINES = [
  rec('med-panadol', 'Panadol', 'Paracetamol', ['Paracetamol'], '500', 'mg', 'Tablet', 'Analgesic / Antipyretic', ['acetaminophen', 'calpol']),
  rec('med-brufen', 'Brufen', 'Ibuprofen', ['Ibuprofen'], '400', 'mg', 'Tablet', 'NSAID (anti-inflammatory)', ['advil']),
  rec('med-disprin', 'Disprin', 'Aspirin', ['Aspirin'], '300', 'mg', 'Dispersible tablet', 'Antiplatelet / Analgesic', ['acetylsalicylic acid', 'ecosprin']),
  rec('med-augmentin', 'Augmentin', 'Co-amoxiclav', ['Amoxicillin', 'Clavulanic acid'], '500/125', 'mg', 'Tablet', 'Antibiotic (penicillin)', ['amoxicillin/clavulanate']),
  rec('med-amoxil', 'Amoxil', 'Amoxicillin', ['Amoxicillin'], '500', 'mg', 'Capsule', 'Antibiotic (penicillin)'),
  rec('med-coumadin', 'Coumadin', 'Warfarin', ['Warfarin'], '5', 'mg', 'Tablet', 'Anticoagulant'),
  rec('med-glucophage', 'Glucophage', 'Metformin', ['Metformin'], '500', 'mg', 'Tablet', 'Antidiabetic (biguanide)'),
  rec('med-lipitor', 'Lipitor', 'Atorvastatin', ['Atorvastatin'], '20', 'mg', 'Tablet', 'Lipid-lowering (statin)'),
  rec('med-zocor', 'Zocor', 'Simvastatin', ['Simvastatin'], '20', 'mg', 'Tablet', 'Lipid-lowering (statin)'),
  rec('med-klaricid', 'Klaricid', 'Clarithromycin', ['Clarithromycin'], '500', 'mg', 'Tablet', 'Antibiotic (macrolide)'),
  rec('med-losec', 'Losec', 'Omeprazole', ['Omeprazole'], '20', 'mg', 'Capsule', 'Proton pump inhibitor', ['risek']),
  rec('med-plavix', 'Plavix', 'Clopidogrel', ['Clopidogrel'], '75', 'mg', 'Tablet', 'Antiplatelet'),
  rec('med-zestril', 'Zestril', 'Lisinopril', ['Lisinopril'], '10', 'mg', 'Tablet', 'ACE inhibitor (antihypertensive)'),
  rec('med-aldactone', 'Aldactone', 'Spironolactone', ['Spironolactone'], '25', 'mg', 'Tablet', 'Potassium-sparing diuretic'),
  rec('med-norvasc', 'Norvasc', 'Amlodipine', ['Amlodipine'], '5', 'mg', 'Tablet', 'Calcium channel blocker'),
  rec('med-cipro', 'Cipro', 'Ciprofloxacin', ['Ciprofloxacin'], '500', 'mg', 'Tablet', 'Antibiotic (fluoroquinolone)', ['ciproxin']),
  rec('med-maalox', 'Maalox', 'Aluminium hydroxide + Magnesium hydroxide', ['Aluminium hydroxide', 'Magnesium hydroxide'], '225/200 per 5', 'ml', 'Oral suspension', 'Antacid'),
  rec('med-zoloft', 'Zoloft', 'Sertraline', ['Sertraline'], '50', 'mg', 'Tablet', 'Antidepressant (SSRI)'),
  rec('med-tramal', 'Tramal', 'Tramadol', ['Tramadol'], '50', 'mg', 'Capsule', 'Opioid analgesic'),
  rec('med-zyrtec', 'Zyrtec', 'Cetirizine', ['Cetirizine'], '10', 'mg', 'Tablet', 'Antihistamine'),
  rec('med-synthroid', 'Synthroid', 'Levothyroxine', ['Levothyroxine'], '50', 'mcg', 'Tablet', 'Thyroid hormone'),
]
