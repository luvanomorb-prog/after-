// frontend/src/lib/future-self/mock-data.js

export const mockFutureSelf = {
  id: 'future-self-builder-2040',
  scenarioId: 'builder-2040',
  name: 'الباني',
  currentAge: 38,
  targetYear: 2040,
  
  personalityEvolution: [
    'أكثر تركيزاً',
    'أقل تفاعلية',
    'أكثر تأملاً',
    'أكثر انتقائية'
  ],
  
  dominantValues: ['الاستقلال', 'الإنجاز', 'الإبداع'],
  
  beliefs: [
    'النجاح الحقيقي هو الاستمرارية',
    'الفشل جزء من العملية',
    'الاستقلال يستحق المخاطرة'
  ],
  
  habits: [
    'عمل منظم',
    'قراءة عميقة',
    'تأمل صباحي'
  ],
  
  majorExperiences: [
    {
      id: 'exp1',
      year: 2030,
      title: 'تغيير مهني كبير',
      description: 'انتقال إلى مجال جديد تماماً',
      type: 'career',
      cause: 'القرارات المتكررة نحو الاستقلال',
      effect: 'استقلالية أعلى ومخاطر محسوبة',
      confidence: 0.7,
      source: 'simulation'
    },
    {
      id: 'exp2',
      year: 2033,
      title: 'فشل مشروع',
      description: 'محاولة فاشلة في بداية جديدة',
      type: 'financial',
      cause: 'مخاطرة عالية في ظل عدم استقرار',
      effect: 'تغيير النهج نحو الحذر المدروس',
      confidence: 0.6,
      source: 'simulation'
    },
    {
      id: 'exp3',
      year: 2038,
      title: 'تعافي ونمو',
      description: 'بناء جديد بعد الفشل',
      type: 'career',
      cause: 'التعلم من التجربة السابقة',
      effect: 'نضج مهني واستدامة',
      confidence: 0.8,
      source: 'simulation'
    }
  ],
  
  decisions: [
    {
      id: 'dec1',
      year: 2028,
      description: 'اختيار المسار الريادي',
      context: 'استقرار مهني مقابل فرصة جديدة',
      alternatives: ['البقاء في الوظيفة', 'بدء مشروع'],
      chosenPath: 'بدء مشروع',
      consequences: ['استقلالية', 'مخاطر مالية', 'نمو شخصي'],
      uncertainty: 0.6
    }
  ],
  
  regrets: [
    'انتظرت طويلاً قبل اتخاذ تلك الخطوة'
  ],
  
  achievements: [
    'بنيت شيئاً استمر أطول مما توقعت',
    'تغلب على خوف الفشل'
  ],
  
  unresolvedQuestions: [
    'ما معنى النجاح حقاً؟',
    'هل هذه الحياة التي اخترتها؟'
  ],
  
  worldview: 'الحياة رحلة من التجارب، والنجاح هو الاستمرارية',
  
  speechProfile: {
    tone: 'reflective',
    pace: 0.4,
    formality: 0.5,
    emotionality: 0.6,
    vocabulary: ['حقيقي', 'يستحق', 'استمرارية', 'نضج'],
    humor: 0.3,
    hesitation: 0.4,
    silenceFrequency: 0.6,
    directness: 0.7
  },
  
  memory: {
    inheritedMemories: [
      'الانتقال من المنزل (2018)',
      'بداية العمل الحر (2022)'
    ],
    simulatedMemories: [
      'تغيير مهني كبير (2030)',
      'فشل مشروع (2033)'
    ],
    conversationMemories: []
  },
  
  uncertainty: [
    'العلاقات المستقبلية',
    'الأحداث العالمية',
    'الفرص غير المتوقعة'
  ],
  
  simulationContext: {
    scenarioId: 'builder-2040',
    scenarioName: 'الباني',
    targetYear: 2040,
    activeAssumptions: [
      'تستمر في تطوير مسارك المهني',
      'تعطي الأولوية للاستقلال المالي'
    ],
    uncertainties: [
      'العلاقات طويلة المدى',
      'تغيرات السوق'
    ],
    sourceVersion: 'v1.1'
  }
};

export const mockSimulationWorld = {
  year: 2040,
  timeOfDay: '19:42',
  location: 'غير معروف',
  weather: 'هادئ',
  technologyLevel: 'متقدم',
  environment: 'حضري هادئ',
  socialContext: 'منعزل لكن متصل'
};

export const mockConversationResponses = {
  greeting: [
    'جئت أبكر مما توقعت...',
    'أو ربما جئت بالضبط عندما كنت بحاجة.',
    'كانت تمطر هنا منذ لحظات.'
  ],
  reflection: [
    'أفكر في تلك الخيارات التي بدت صغيرة آنذاك.',
    'هل تعلم... بعض القرارات غيّرت كل شيء.',
    'كنت أتساءل متى ستأتي.'
  ],
  challenge: [
    'لماذا تسمي هذا حلمك إذا كنت تختار كل شيء آخر؟',
    'هل أنت خائف من الفشل... أم من معرفة ما سيحدث لو حاولت حقاً؟',
    'ماذا لو كان الخوف هو الشيء الوحيد الذي يمنعك؟'
  ]
};