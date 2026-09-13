// frontend/src/lib/temporal-dna/engine.js

import { mockTemporalDNA, temporalEvolution } from './mock-data';

/**
 * توليد Temporal DNA بناءً على السنة المستهدفة
 */
export function generateTemporalDNA(userId, targetYear, scenario = null) {
  const evolution = temporalEvolution[targetYear] || temporalEvolution[2026];
  
  const dimensions = [];
  const categories = ['values', 'goals', 'habits', 'decisions', 'relationships', 'memories', 'motivations', 'fears'];
  
  categories.forEach(category => {
    if (evolution.dimensions[category]) {
      evolution.dimensions[category].forEach(item => {
        dimensions.push({
          ...item,
          category,
          year: targetYear,
        });
      });
    }
  });
  
  // ✅ أضف بيانات افتراضية للاختبار
  const mockEvidences = [
    { id: 'ev1', type: 'memory', description: 'الانتقال من المنزل في سن 18', year: 2018, source: 'USER_PROVIDED', confidence: 0.95 },
    { id: 'ev2', type: 'memory', description: 'بداية العمل الحر في 2022', year: 2022, source: 'USER_PROVIDED', confidence: 0.9 },
    { id: 'ev3', type: 'decision', description: 'رفض عرض عمل مستقر في 2025', year: 2025, source: 'USER_PROVIDED', confidence: 0.85 },
  ];

  const mockEvidenceConnections = [
    { dimensionId: 'v2', evidenceId: 'ev1', relationship: 'supports', strength: 0.8 },
    { dimensionId: 'v2', evidenceId: 'ev2', relationship: 'supports', strength: 0.9 },
    { dimensionId: 'v1', evidenceId: 'ev1', relationship: 'supports', strength: 0.6 },
    { dimensionId: 'd1', evidenceId: 'ev3', relationship: 'supports', strength: 0.9 },
  ];

  const mockChangeLog = [
    {
      id: 'cl1',
      type: 'increase',
      dimensionName: 'الحرية',
      fromValue: 'HIGH',
      toValue: 'VERY_HIGH',
      year: 2022,
      reason: 'بداية العمل الحر وزيادة الاستقلالية',
      relatedEvents: ['ev2'],
    },
    {
      id: 'cl2',
      type: 'decrease',
      dimensionName: 'الاستقرار',
      fromValue: 'HIGH',
      toValue: 'MODERATE',
      year: 2022,
      reason: 'ترك الوظيفة الثابتة',
      relatedEvents: ['ev2'],
    },
  ];

  const mockScenarioFingerprints = [
    {
      scenarioId: 'future-a',
      scenarioName: 'ريادة الأعمال',
      year: 2040,
      dimensions: [
        { name: 'الحرية', intensity: 9, color: '#60a5fa' },
        { name: 'العائلة', intensity: 6, color: '#ec4899' },
        { name: 'المخاطرة', intensity: 8, color: '#f59e0b' },
        { name: 'الاستقرار', intensity: 4, color: '#34d399' },
        { name: 'الطموح', intensity: 10, color: '#a78bfa' },
      ],
    },
    {
      scenarioId: 'future-b',
      scenarioName: 'الحياة المستقرة',
      year: 2040,
      dimensions: [
        { name: 'الحرية', intensity: 5, color: '#60a5fa' },
        { name: 'العائلة', intensity: 9, color: '#ec4899' },
        { name: 'المخاطرة', intensity: 3, color: '#f59e0b' },
        { name: 'الاستقرار', intensity: 9, color: '#34d399' },
        { name: 'الطموح', intensity: 6, color: '#a78bfa' },
      ],
    },
  ];

  return {
    userId,
    currentYear: targetYear,
    dimensions,
    mutations: evolution.mutations || [],
    coreIdentity: evolution.coreIdentity || ['العائلة', 'الحرية'],
    // ✅ أضف هذه الخصائص
    evidences: mockEvidences,
    evidenceConnections: mockEvidenceConnections,
    changeLog: mockChangeLog,
    scenarioFingerprints: mockScenarioFingerprints,
    metadata: {
      lastUpdated: new Date().toISOString(),
      basedOn: 'بيانات المحاكاة الحالية',
      sources: 'USER_PROVIDED, INFERRED, SIMULATION',
      version: 'v1.1',
      realityLabel: targetYear === 2026 ? 'الهوية الحالية' : targetYear < 2026 ? 'الهوية السابقة' : 'الهوية المحاكاة',
      realityType: targetYear === 2026 ? 'current' : targetYear < 2026 ? 'historical' : 'simulated',
    },
  };
}

/**
 * الحصول على مقارنة الواقع
 */
export function getRealityComparison(dnaData) {
  const realityTypes = {
    current: {
      label: 'الحاضر',
      year: 2026,
      icon: '●',
      color: '#60a5fa',
    },
    historical: {
      label: 'الماضي',
      year: 2020,
      icon: '◐',
      color: '#a78bfa',
    },
    simulated: {
      label: 'المستقبل',
      year: 2040,
      icon: '◑',
      color: '#34d399',
    },
  };
  
  const currentType = dnaData?.metadata?.realityType || 'current';
  
  return {
    current: realityTypes.current,
    historical: realityTypes.historical,
    simulated: realityTypes.simulated,
    active: realityTypes[currentType] || realityTypes.current,
  };
}

/**
 * اكتشاف التناقضات في Temporal DNA
 */
export function detectContradictions(dna) {
  const contradictions = [];
  
  if (!dna || !dna.dimensions) return contradictions;
  
  const values = dna.dimensions.filter(d => d.category === 'values');
  const fears = dna.dimensions.filter(d => d.category === 'fears');
  
  const freedom = values.find(v => v.name === 'الحرية');
  const stability = values.find(v => v.name === 'الاستقرار');
  
  if (freedom && stability) {
    if (freedom.value === 'HIGH' && stability.value === 'HIGH') {
      contradictions.push({
        type: 'VALUE_CONFLICT',
        description: 'أنت ت prioritize كل من الحرية والاستقرار',
        dimensions: [freedom, stability],
        severity: 'MODERATE',
      });
    }
  }
  
  const adventure = values.find(v => v.name === 'المغامرة');
  const fearFailure = fears.find(f => f.name === 'الفشل');
  
  if (adventure && fearFailure) {
    if (adventure.value === 'HIGH' && fearFailure.value === 'HIGH') {
      contradictions.push({
        type: 'VALUE_FEAR_CONFLICT',
        description: 'شغفك بالمغامرة يتعارض مع خوفك من الفشل',
        dimensions: [adventure, fearFailure],
        severity: 'HIGH',
      });
    }
  }
  
  return contradictions;
}

/**
 * الحصول على شبكة الأدلة لبعد معين
 */
export function getEvidenceNetwork(dimensionId, evidences, connections) {
  if (!dimensionId || !evidences || !connections) {
    return [];
  }
  
  const relevantConnections = connections.filter(
    conn => conn.dimensionId === dimensionId
  );
  
  return relevantConnections.map(conn => {
    const evidence = evidences.find(ev => ev.id === conn.evidenceId);
    if (!evidence) return null;
    
    return {
      ...evidence,
      relationship: conn.relationship || 'supports',
      strength: conn.strength || 0.5,
    };
  }).filter(Boolean);
}

export default {
  generateTemporalDNA,
  getRealityComparison,
  detectContradictions,
  getEvidenceNetwork,
};