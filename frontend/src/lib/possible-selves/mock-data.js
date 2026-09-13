// frontend/src/lib/possible-selves/mock-data.js

export const mockPossibleSelves = [
  {
    id: 'builder-2040',
    name: 'الباني',
    description: 'حياة تشكلها الطموح والاستقلال والإبداع طويل الأمد',
    targetYear: 2040,
    scenarioType: 'CAREER_FOCUSED',
    uncertaintyLevel: 0.4,
    dominantValues: ['الاستقلال', 'الإنجاز', 'الإبداع'],
    goals: ['بناء شركة ناجحة', 'الاستقلال المالي', 'تطوير مشاريع مؤثرة'],
    assumptions: [
      'تستمر في تطوير مسارك المهني الحالي',
      'تعطي الأولوية للاستقلال المالي',
      'تقبل المخاطر المعتدلة',
      'تبقى منفتحاً على التغيير'
    ],
    gains: [
      'استقلالية عالية',
      'نمو مهني سريع',
      'إنجازات شخصية'
    ],
    tradeoffs: [
      'وقت شخصي محدود',
      'مخاطر مهنية',
      'استقرار متغير'
    ],
    unknowns: [
      'العلاقات المستقبلية',
      'أحداث غير متوقعة',
      'فرص خارجية'
    ],
    fingerprint: {
      dimensions: [
        { name: 'الحرية', intensity: 8, color: '#60a5fa' },
        { name: 'الاستقرار', intensity: 5, color: '#34d399' },
        { name: 'الإنجاز', intensity: 9, color: '#a78bfa' },
        { name: 'العائلة', intensity: 5, color: '#ec4899' },
        { name: 'المخاطرة', intensity: 7, color: '#f59e0b' }
      ]
    },
    sourceVersion: 'v1.1',
    createdAt: '2026-08-12',
  },
  {
    id: 'explorer-2040',
    name: 'المستكشف',
    description: 'حياة تسيرها الحرية والتجارب والتغيير والاكتشاف',
    targetYear: 2040,
    scenarioType: 'EXPLORATION',
    uncertaintyLevel: 0.6,
    dominantValues: ['الحرية', 'المغامرة', 'المعرفة'],
    goals: ['السفر حول العالم', 'تجارب جديدة', 'اكتشاف الذات'],
    assumptions: [
      'تختار الحرية على الاستقرار',
      'تبقى منفتحاً على التغيير الجغرافي',
      'تتبنى فرصاً جديدة',
      'تقبل عدم اليقين'
    ],
    gains: [
      'حرية عالية',
      'تجارب غنية',
      'مرونة عالية'
    ],
    tradeoffs: [
      'استقرار مالي متغير',
      'علاقات طويلة المدى صعبة',
      'استقرار منخفض'
    ],
    unknowns: [
      'الوجهات المستقبلية',
      'المجتمعات الجديدة',
      'فرص الاكتشاف'
    ],
    fingerprint: {
      dimensions: [
        { name: 'الحرية', intensity: 9, color: '#60a5fa' },
        { name: 'الاستقرار', intensity: 3, color: '#34d399' },
        { name: 'الإنجاز', intensity: 6, color: '#a78bfa' },
        { name: 'العائلة', intensity: 4, color: '#ec4899' },
        { name: 'المخاطرة', intensity: 8, color: '#f59e0b' }
      ]
    },
    sourceVersion: 'v1.1',
    createdAt: '2026-08-12',
  },
  {
    id: 'stable-2040',
    name: 'مسار الاستقرار',
    description: 'حياة تقوم على الأمان والدخل المتوقع والأسرة',
    targetYear: 2040,
    scenarioType: 'STABLE_PATH',
    uncertaintyLevel: 0.2,
    dominantValues: ['الاستقرار', 'الأمان', 'العائلة'],
    goals: ['أمن مالي', 'استقرار وظيفي', 'حياة عائلية'],
    assumptions: [
      'تبحث عن الأمان الوظيفي',
      'تعطي الأولوية للاستقرار',
      'تبقى قريباً من العائلة',
      'تقلل المخاطر'
    ],
    gains: [
      'استقرار عالي',
      'أمان مالي',
      'حياة متوازنة'
    ],
    tradeoffs: [
      'مخاطرة منخفضة',
      'نمو محدود',
      'مرونة قليلة'
    ],
    unknowns: [
      'تطورات مهنية',
      'تغيرات عائلية',
      'فرص محدودة'
    ],
    fingerprint: {
      dimensions: [
        { name: 'الحرية', intensity: 4, color: '#60a5fa' },
        { name: 'الاستقرار', intensity: 9, color: '#34d399' },
        { name: 'الإنجاز', intensity: 5, color: '#a78bfa' },
        { name: 'العائلة', intensity: 8, color: '#ec4899' },
        { name: 'المخاطرة', intensity: 2, color: '#f59e0b' }
      ]
    },
    sourceVersion: 'v1.1',
    createdAt: '2026-08-12',
  },
  {
    id: 'risk-taker-2040',
    name: 'المخاطِر',
    description: 'مسار يفضي إلى قرارات طموحة وفرص عالية المخاطر',
    targetYear: 2040,
    scenarioType: 'RISK_TAKER',
    uncertaintyLevel: 0.8,
    dominantValues: ['الطموح', 'المخاطرة', 'النمو'],
    goals: ['فرص استثنائية', 'تغيير جذري', 'تأثير كبير'],
    assumptions: [
      'تقبل مخاطر عالية',
      'تتبع فرصاً غير تقليدية',
      'تتخذ قرارات كبيرة',
      'تتبنى التغيير السريع'
    ],
    gains: [
      'فرص استثنائية',
      'نمو سريع',
      'تأثير كبير'
    ],
    tradeoffs: [
      'مخاطر عالية',
      'عدم استقرار',
      'خسائر محتملة'
    ],
    unknowns: [
      'نتائج القرارات',
      'فرص متغيرة',
      'تحديات غير متوقعة'
    ],
    fingerprint: {
      dimensions: [
        { name: 'الحرية', intensity: 7, color: '#60a5fa' },
        { name: 'الاستقرار', intensity: 2, color: '#34d399' },
        { name: 'الإنجاز', intensity: 9, color: '#a78bfa' },
        { name: 'العائلة', intensity: 3, color: '#ec4899' },
        { name: 'المخاطرة', intensity: 10, color: '#f59e0b' }
      ]
    },
    sourceVersion: 'v1.1',
    createdAt: '2026-08-12',
  },
  {
    id: 'unexpected-2040',
    name: 'الذات غير المتوقعة',
    description: 'مسير غير معتاد يجمع بين قيم وفرص غير متوقعة',
    targetYear: 2040,
    scenarioType: 'UNEXPECTED',
    uncertaintyLevel: 0.7,
    dominantValues: ['التطور', 'المرونة', 'التكيف'],
    goals: ['مسار غير تقليدي', 'تجارب فريدة', 'نمو شخصي عميق'],
    assumptions: [
      'تتبنى تغييراً جذرياً',
      'تعيد تعريف النجاح',
      'تستكشف مجالات جديدة',
      'تبقى منفتحة على كل الاحتمالات'
    ],
    gains: [
      'مسار فريد',
      'تطور شخصي',
      'مرونة عالية'
    ],
    tradeoffs: [
      'عدم اليقين',
      'انحراف عن المعتاد',
      'مخاطر وجودية'
    ],
    unknowns: [
      'الاتجاهات الجديدة',
      'التحديات غير المتوقعة',
      'الفرص المفاجئة'
    ],
    fingerprint: {
      dimensions: [
        { name: 'الحرية', intensity: 6, color: '#60a5fa' },
        { name: 'الاستقرار', intensity: 4, color: '#34d399' },
        { name: 'الإنجاز', intensity: 7, color: '#a78bfa' },
        { name: 'العائلة', intensity: 5, color: '#ec4899' },
        { name: 'المخاطرة', intensity: 6, color: '#f59e0b' }
      ]
    },
    sourceVersion: 'v1.1',
    createdAt: '2026-08-12',
  }
];

export const mockIdentityDeltas = {
  'builder-2040': [
    { dimension: 'الاستقلال', currentState: 'HIGH', scenarioState: 'VERY_HIGH', changeType: 'EVOLVED', reason: 'مدفوعة بقرارات مهنية متكررة' },
    { dimension: 'المخاطرة', currentState: 'MODERATE', scenarioState: 'HIGH', changeType: 'EVOLVED', reason: 'التعرض لمخاطر محسوبة في المسار المهني' },
    { dimension: 'الاستقرار', currentState: 'MODERATE', scenarioState: 'LOW', changeType: 'REDUCED', reason: 'المقايضة بالنمو المهني' }
  ],
  'explorer-2040': [
    { dimension: 'الحرية', currentState: 'HIGH', scenarioState: 'VERY_HIGH', changeType: 'EVOLVED', reason: 'قرارات متتالية تجاه الحرية' },
    { dimension: 'الاستقرار', currentState: 'MODERATE', scenarioState: 'LOW', changeType: 'REDUCED', reason: 'المقايضة بالتجارب الجديدة' }
  ],
  'stable-2040': [
    { dimension: 'الاستقرار', currentState: 'MODERATE', scenarioState: 'VERY_HIGH', changeType: 'EVOLVED', reason: 'قرارات متسقة تجاه الأمان' },
    { dimension: 'الحرية', currentState: 'HIGH', scenarioState: 'MODERATE', changeType: 'REDUCED', reason: 'المقايضة بالأمان' }
  ]
};

export const mockScenarioTimelines = {
  'builder-2040': [
    { year: 2026, label: 'نقطة البداية', type: 'START' },
    { year: 2030, label: 'بداية بناء المشروع', type: 'DECISION' },
    { year: 2035, label: 'توسع وانطلاق', type: 'CHANGE' },
    { year: 2040, label: 'مسار راسخ', type: 'ESTABLISHED' }
  ],
  'explorer-2040': [
    { year: 2026, label: 'نقطة البداية', type: 'START' },
    { year: 2030, label: 'أول رحلة كبرى', type: 'DECISION' },
    { year: 2035, label: 'تغيير جذري في المسار', type: 'CHANGE' },
    { year: 2040, label: 'حياة الترحال', type: 'ESTABLISHED' }
  ],
  'stable-2040': [
    { year: 2026, label: 'نقطة البداية', type: 'START' },
    { year: 2030, label: 'استقرار مهني', type: 'DECISION' },
    { year: 2035, label: 'بناء أسرة', type: 'CHANGE' },
    { year: 2040, label: 'حياة مستقرة', type: 'ESTABLISHED' }
  ]
};