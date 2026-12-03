// Patient View copy in English and Urdu (demonstration translations).

export const T = {
  en: {
    summaryTitle: 'Your prescription at a glance',
    summary: (m, i, h) =>
      `We found ${m} medicine${m === 1 ? '' : 's'} in this prescription. ` +
      (i === 0
        ? 'No known interactions were detected in the available data.'
        : `${i} possible interaction${i === 1 ? ' was' : 's were'} found${h ? `, including ${h} marked as high severity` : ''}.`),
    medicines: 'Your medicines',
    strength: 'Strength',
    dose: 'How much to take',
    howOften: 'How often',
    duration: 'For how long',
    interactions: 'Possible interactions',
    whatItMeans: 'What this means',
    symptoms: 'Symptoms to discuss with a healthcare professional',
    precautions: 'General precautions',
    questions: 'Questions to ask your doctor or pharmacist',
    noInteractions: 'No known interactions were detected in the available data.',
    notSafeGuarantee: 'This does not guarantee the medicines are safe to take together.',
    unknownPairs: 'Some medicine pairs could not be checked because a medicine was not recognised.',
    notIdentified: 'Not identified',
    generalPrecautions: [
      'Keep taking your medicines as prescribed unless your doctor tells you otherwise.',
      'Do not stop, replace or change any medicine on your own.',
      'Tell your doctor and pharmacist about every medicine, supplement and herbal product you use.',
      'Seek urgent medical help if you have severe or sudden symptoms.',
    ],
    doctorQuestions: [
      'Is it intended that I take these medicines together?',
      'Are there symptoms I should watch out for?',
      'Do I need any blood tests or check-ups while taking these?',
      'Should I take these medicines at different times of day?',
      'Are there foods, drinks or other medicines I should avoid?',
    ],
    severity: { high: 'High', moderate: 'Moderate', low: 'Low', none: 'No known interaction', unknown: 'Unknown' },
    severityMeaning: {
      high: 'May cause serious problems. Talk to your doctor or pharmacist soon.',
      moderate: 'May need extra care or monitoring. Mention it to your doctor or pharmacist.',
      low: 'Usually minor. Keep your doctor or pharmacist informed.',
    },
  },
  ur: {
    summaryTitle: 'آپ کا نسخہ ایک نظر میں',
    summary: (m, i, h) =>
      `اس نسخے میں ${m} دوائیں ملیں۔ ` +
      (i === 0
        ? 'دستیاب معلومات میں کوئی معلوم تعامل نہیں ملا۔'
        : `${i} ممکنہ تعامل ملے${h ? `، جن میں ${h} زیادہ شدت کے ہیں` : ''}۔`),
    medicines: 'آپ کی دوائیں',
    strength: 'طاقت',
    dose: 'کتنی مقدار لینی ہے',
    howOften: 'کتنی بار',
    duration: 'کتنے عرصے کے لیے',
    interactions: 'ممکنہ تعاملات',
    whatItMeans: 'اس کا مطلب',
    symptoms: 'وہ علامات جن پر ڈاکٹر سے بات کریں',
    precautions: 'عمومی احتیاط',
    questions: 'اپنے ڈاکٹر یا فارماسسٹ سے پوچھنے کے سوالات',
    noInteractions: 'دستیاب معلومات میں کوئی معلوم تعامل نہیں ملا۔',
    notSafeGuarantee: 'اس کا مطلب یہ نہیں کہ یہ دوائیں ایک ساتھ لینا یقینی طور پر محفوظ ہے۔',
    unknownPairs: 'کچھ دواؤں کے جوڑے چیک نہیں ہو سکے کیونکہ ایک دوا پہچانی نہیں گئی۔',
    notIdentified: 'شناخت نہیں ہوئی',
    generalPrecautions: [
      'جب تک ڈاکٹر نہ کہے، اپنی دوائیں نسخے کے مطابق لیتے رہیں۔',
      'کوئی بھی دوا خود سے بند، تبدیل یا کم زیادہ نہ کریں۔',
      'اپنے ڈاکٹر اور فارماسسٹ کو اپنی تمام دواؤں اور سپلیمنٹس کے بارے میں بتائیں۔',
      'اگر اچانک یا شدید علامات ہوں تو فوری طبی مدد حاصل کریں۔',
    ],
    doctorQuestions: [
      'کیا یہ دوائیں ایک ساتھ لینا ضروری ہے؟',
      'مجھے کن علامات پر نظر رکھنی چاہیے؟',
      'کیا ان دواؤں کے دوران مجھے کوئی ٹیسٹ کروانا ہوگا؟',
      'کیا مجھے یہ دوائیں دن کے مختلف اوقات میں لینی چاہئیں؟',
      'کیا مجھے کسی کھانے، مشروب یا دوا سے پرہیز کرنا چاہیے؟',
    ],
    severity: { high: 'زیادہ', moderate: 'درمیانی', low: 'کم', none: 'کوئی معلوم تعامل نہیں', unknown: 'نامعلوم' },
    severityMeaning: {
      high: 'سنگین مسئلہ ہو سکتا ہے۔ جلد اپنے ڈاکٹر یا فارماسسٹ سے بات کریں۔',
      moderate: 'اضافی احتیاط یا نگرانی کی ضرورت ہو سکتی ہے۔ اپنے ڈاکٹر کو بتائیں۔',
      low: 'عام طور پر معمولی۔ اپنے ڈاکٹر یا فارماسسٹ کو آگاہ رکھیں۔',
    },
  },
}
