// FICTIONAL sample prescriptions for demonstration. Patients, doctors and clinics are invented.

export const SAMPLE_PRESCRIPTIONS = [
  {
    id: 'sample-a',
    label: 'Anticoagulant + antibiotic',
    clinic: 'Greenfield Family Clinic (fictional)',
    doctor: 'Dr. A. Rahman (fictional)',
    patient: 'Patient: Sample Patient A, 64 y',
    lines: [
      'Coumadin 5 mg tablet — 1 tablet once daily, oral, for 30 days. Take in the evening.',
      'Disprin 300 mg — 1 tablet once daily, oral, after meals.',
      'Augmentin 625 mg — 1 tablet twice daily, oral, for 7 days.',
      'Panadol 500 mg — 1-2 tablets when required, oral. Maximum 4 times daily.',
    ],
  },
  {
    id: 'sample-b',
    label: 'Cardiac follow-up',
    clinic: 'Lakeside Heart Centre (fictional)',
    doctor: 'Dr. S. Malik (fictional)',
    patient: 'Patient: Sample Patient B, 58 y',
    lines: [
      'Lipitor 20 mg — 1 tablet at night, oral, for 90 days.',
      'Klaricid 500 mg — 1 tablet twice daily, oral, for 7 days.',
      'Losec 20 mg capsule — 1 capsule once daily before breakfast, oral.',
      'Plavix 75 mg — 1 tablet once daily, oral, for 90 days.',
      'Norvasc 5 mg — 1 tablet once daily, oral.',
    ],
  },
  {
    id: 'sample-c',
    label: 'Blood pressure + pain',
    clinic: 'Riverside Medical Practice (fictional)',
    doctor: 'Dr. N. Hussain (fictional)',
    patient: 'Patient: Sample Patient C, 71 y',
    lines: [
      'Zestril 10 mg — 1 tablet once daily, oral.',
      'Aldactone 25 mg — 1 tablet once daily, oral.',
      'Brufen 400 mg — 1 tablet three times daily after meals, oral, for 5 days.',
      'Glucophage 500 mg — 1 tablet twice daily with meals, oral.',
    ],
  },
  {
    id: 'sample-d',
    label: 'Mixed prescription',
    clinic: 'Northgate Clinic (fictional)',
    doctor: 'Dr. F. Qureshi (fictional)',
    patient: 'Patient: Sample Patient D, 42 y',
    lines: [
      'Zoloft 50 mg — 1 tablet once daily in the morning, oral.',
      'Tramal 50 mg capsule — 1 capsule every 8 hours when required, oral, for 5 days.',
      'Zyrtec 10 mg — 1 tablet at night, oral, for 14 days.',
      'Cipro 500 mg — 1 tablet twice daily, oral, for 5 days.',
      'Maalox suspension — 10 ml three times daily after meals, oral.',
    ],
  },
]

export const sampleText = (s) =>
  [s.clinic, s.doctor, s.patient, 'Rx', ...s.lines.map((l, i) => `${i + 1}. ${l}`)].join('\n')

export const findSampleById = (id) => SAMPLE_PRESCRIPTIONS.find((s) => s.id === id)
