// frontend/src/lib/temporal-dna/mock-data.js

// ============================================
// البيانات الأساسية
// ============================================

export const mockDimensions = {
  values: [
    { id: 'v1', name: 'العائلة', value: 'HIGH', source: 'USER_PROVIDED', status: 'FACT' },
    { id: 'v2', name: 'الحرية', value: 'HIGH', source: 'USER_PROVIDED', status: 'FACT' },
    { id: 'v3', name: 'المعرفة', value: 'MODERATE', source: 'INFERRED', status: 'INFERENCE' },
    { id: 'v4', name: 'الاستقرار', value: 'MODERATE', source: 'USER_PROVIDED', status: 'BELIEF' },
    { id: 'v5', name: 'الإبداع', value: 'HIGH', source: 'INFERRED', status: 'INFERENCE' },
  ],
  goals: [
    { id: 'g1', name: 'بناء شركة ناشئة', value: 'HIGH', source: 'USER_PROVIDED', status: 'DESIRE' },
    { id: 'g2', name: 'السفر حول العالم', value: 'MODERATE', source: 'USER_PROVIDED', status: 'DESIRE' },
    { id: 'g3', name: 'الاستقلال المالي', value: 'HIGH', source: 'USER_PROVIDED', status: 'GOAL' },
  ],
  habits: [
    { id: 'h1', name: 'العمل المنتظم', value: 'HIGH', source: 'INFERRED', status: 'INFERENCE' },
    { id: 'h2', name: 'القراءة', value: 'MODERATE', source: 'USER_PROVIDED', status: 'FACT' },
  ],
  decisions: [
    { id: 'd1', name: 'المخاطرة', value: 'MODERATE', source: 'INFERRED', status: 'INFERENCE' },
    { id: 'd2', name: 'التأني في القرارات', value: 'HIGH', source: 'USER_PROVIDED', status: 'BELIEF' },
  ],
  relationships: [
    { id: 'r1', name: 'العائلة', value: 'HIGH', source: 'USER_PROVIDED', status: 'FACT' },
    { id: 'r2', name: 'الأصدقاء المقربين', value: 'MODERATE', source: 'INFERRED', status: 'INFERENCE' },
  ],
  memories: [
    { id: 'm1', name: 'الانتقال من المنزل', year: 2019, significance: 'HIGH' },
    { id: 'm2', name: 'بداية العمل الحر', year: 2022, significance: 'HIGH' },
    { id: 'm3', name: 'رفض فرصة مستقرة', year: 2025, significance: 'MODERATE' },
  ],
  motivations: [
    { id: 'mo1', name: 'الاستقلالية', value: 'HIGH', source: 'INFERRED', status: 'INFERENCE' },
    { id: 'mo2', name: 'الإنجاز', value: 'HIGH', source: 'USER_PROVIDED', status: 'DESIRE' },
  ],
  fears: [
    { id: 'f1', name: 'الفشل', value: 'MODERATE', source: 'USER_PROVIDED', status: 'FEAR' },
    { id: 'f2', name: 'الندم', value: 'HIGH', source: 'INFERRED', status: 'INFERENCE' },
    { id: 'f3', name: 'ضياع الوقت', value: 'HIGH', source: 'USER_PROVIDED', status: 'FEAR' },
  ],
};

export const mockMutations = [
  {
    id: 'mut1',
    type: 'MIGRATION',
    description: 'الانتقال إلى مدينة جديدة',
    year: 2025,
    affectedDimensions: ['الحرية', 'العائلة', 'المخاطرة'],
    isSimulated: false,
  },
  {
    id: 'mut2',
    type: 'CAREER_CHANGE',
    description: 'تغيير المسار المهني',
    year: 2030,
    affectedDimensions: ['الاستقرار', 'الإبداع', 'المعرفة'],
    isSimulated: true,
  },
  {
    id: 'mut3',
    type: 'RELATIONSHIP',
    description: 'علاقة جديدة مهمة',
    year: 2035,
    affectedDimensions: ['العائلة', 'الحرية', 'الاستقرار'],
    isSimulated: true,
  },
];

// ============================================
// ✅ التصديرات الرئيسية - تأكد من وجودها
// ============================================

export const mockTemporalDNA = {
  userId: 'demo-user',
  currentYear: 2026,
  dimensions: [
    ...mockDimensions.values,
    ...mockDimensions.goals,
    ...mockDimensions.habits,
    ...mockDimensions.decisions,
    ...mockDimensions.relationships,
    ...mockDimensions.memories,
    ...mockDimensions.motivations,
    ...mockDimensions.fears,
  ],
  mutations: mockMutations,
  coreIdentity: ['العائلة', 'الحرية', 'الإبداع'],
  metadata: {
    lastUpdated: '2026-01-15',
    basedOn: '24 معلومة مؤكدة و 8 أهداف حالية',
    sources: 'USER_PROVIDED, INFERRED, SIMULATION',
  },
};

export const temporalEvolution = {
  2026: {
    dimensions: mockDimensions,
    mutations: mockMutations.filter(m => m.year === 2026 || m.year < 2026),
    coreIdentity: ['العائلة', 'الحرية', 'الإبداع'],
  },
  2030: {
    dimensions: {
      ...mockDimensions,
      values: mockDimensions.values.map(v => 
        v.name === 'الاستقرار' ? { ...v, value: 'HIGH' } : v
      ),
      goals: mockDimensions.goals.map(g =>
        g.name === 'بناء شركة ناشئة' ? { ...g, value: 'HIGH' } : g
      ),
    },
    mutations: mockMutations.filter(m => m.year <= 2030),
    coreIdentity: ['العائلة', 'الحرية', 'الإبداع', 'الاستقرار'],
  },
  2040: {
    dimensions: {
      ...mockDimensions,
      values: mockDimensions.values.map(v =>
        v.name === 'الحرية' ? { ...v, value: 'MODERATE' } :
        v.name === 'العائلة' ? { ...v, value: 'VERY_HIGH' } : v
      ),
      goals: mockDimensions.goals.map(g =>
        g.name === 'السفر حول العالم' ? { ...g, value: 'LOW' } :
        g.name === 'الاستقلال المالي' ? { ...g, value: 'HIGH' } : g
      ),
    },
    mutations: mockMutations.filter(m => m.year <= 2040),
    coreIdentity: ['العائلة', 'الإبداع', 'المعرفة'],
  },
  2050: {
    dimensions: {
      ...mockDimensions,
      values: mockDimensions.values.map(v =>
        v.name === 'العائلة' ? { ...v, value: 'VERY_HIGH' } :
        v.name === 'الحرية' ? { ...v, value: 'LOW' } :
        v.name === 'المعرفة' ? { ...v, value: 'HIGH' } : v
      ),
      goals: mockDimensions.goals.map(g =>
        g.name === 'بناء شركة ناشئة' ? { ...g, value: 'MODERATE' } :
        g.name === 'الاستقلال المالي' ? { ...g, value: 'HIGH' } : g
      ),
    },
    mutations: mockMutations.filter(m => m.year <= 2050),
    coreIdentity: ['العائلة', 'المعرفة', 'الاستقرار'],
  },
  2060: {
    dimensions: {
      ...mockDimensions,
      values: mockDimensions.values.map(v =>
        v.name === 'العائلة' ? { ...v, value: 'HIGH' } :
        v.name === 'الحرية' ? { ...v, value: 'UNCERTAIN' } :
        v.name === 'المعرفة' ? { ...v, value: 'HIGH' } :
        v.name === 'الإبداع' ? { ...v, value: 'MODERATE' } : v
      ),
      goals: mockDimensions.goals.map(g =>
        g.name === 'الاستقلال المالي' ? { ...g, value: 'HIGH' } :
        g.name === 'بناء شركة ناشئة' ? { ...g, value: 'MODERATE' } : g
      ),
    },
    mutations: mockMutations.filter(m => m.year <= 2060),
    coreIdentity: ['العائلة', 'المعرفة', 'الإرث'],
  },
};