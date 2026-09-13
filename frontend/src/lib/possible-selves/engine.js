// frontend/src/lib/possible-selves/engine.js

import { mockPossibleSelves, mockIdentityDeltas, mockScenarioTimelines } from './mock-data';

/**
 * توليد الذوات الممكنة
 */
export function generatePossibleSelves(input) {
  const { temporalDNA, targetYear, scenarioType } = input;
  
  // في الإنتاج، سيكون هذا طلباً إلى الـ Backend
  // حالياً نستخدم البيانات التجريبية
  
  const scenarios = mockPossibleSelves.filter(s => 
    s.targetYear === targetYear &&
    (scenarioType ? s.scenarioType === scenarioType : true)
  );
  
  // إضافة حسابات إضافية
  return scenarios.map(scenario => ({
    ...scenario,
    identityDeltas: mockIdentityDeltas[scenario.id] || [],
    timeline: mockScenarioTimelines[scenario.id] || [],
    sourceVersion: temporalDNA?.metadata?.version || 'v1.0',
    createdAt: new Date().toISOString(),
  }));
}

/**
 * الحصول على تفاصيل الذات الممكنة
 */
export function getPossibleSelfDetails(scenarioId) {
  const scenario = mockPossibleSelves.find(s => s.id === scenarioId);
  if (!scenario) return null;
  
  return {
    ...scenario,
    identityDeltas: mockIdentityDeltas[scenarioId] || [],
    timeline: mockScenarioTimelines[scenarioId] || [],
  };
}

/**
 * حساب فروقات الهوية بين الذات الحالية والذات الممكنة
 */
export function calculateIdentityDelta(currentSelf, possibleSelf) {
  const deltas = [];
  const dimensions = new Set([
    ...Object.keys(currentSelf.dimensions || {}),
    ...possibleSelf.dominantValues || [],
  ]);
  
  dimensions.forEach(dim => {
    const currentValue = currentSelf.dimensions?.[dim] || 'UNKNOWN';
    const scenarioValue = possibleSelf.dominantValues?.includes(dim) ? 'HIGH' : 'UNKNOWN';
    
    let changeType = 'UNKNOWN';
    if (currentValue === scenarioValue) changeType = 'UNCHANGED';
    else if (scenarioValue === 'HIGH' && currentValue !== 'HIGH') changeType = 'NEW';
    else if (scenarioValue === 'LOW' && currentValue === 'HIGH') changeType = 'REDUCED';
    else changeType = 'EVOLVED';
    
    deltas.push({
      dimension: dim,
      currentState: currentValue,
      scenarioState: scenarioValue,
      changeType,
      reason: `مدفوعة بسيناريو ${possibleSelf.name}`,
    });
  });
  
  return deltas;
}

/**
 * مقارنة عدة سيناريوهات
 */
export function comparePossibleSelves(scenarioIds) {
  const scenarios = mockPossibleSelves.filter(s => 
    scenarioIds.includes(s.id)
  );
  
  if (scenarios.length === 0) return null;
  
  // جمع الأبعاد المشتركة
  const allDimensions = new Set();
  scenarios.forEach(s => {
    s.fingerprint.dimensions.forEach(d => allDimensions.add(d.name));
  });
  
  const comparison = Array.from(allDimensions).map(dimName => {
    const values = {};
    scenarios.forEach(s => {
      const dim = s.fingerprint.dimensions.find(d => d.name === dimName);
      values[s.id] = dim ? dim.intensity : 0;
    });
    return {
      name: dimName,
      values,
    };
  });
  
  return {
    scenarioIds,
    scenarios: scenarios.map(s => ({
      id: s.id,
      name: s.name,
      fingerprint: s.fingerprint,
    })),
    comparison,
  };
}

/**
 * تحديث افتراضات السيناريو
 */
export function updateScenarioAssumptions(scenarioId, newAssumptions) {
  // في الإنتاج، سيكون هذا طلباً إلى الـ Backend
  const scenario = mockPossibleSelves.find(s => s.id === scenarioId);
  if (!scenario) return null;
  
  return {
    ...scenario,
    assumptions: newAssumptions,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * تفرع سيناريو
 */
export function forkScenario(scenarioId, newName) {
  const original = mockPossibleSelves.find(s => s.id === scenarioId);
  if (!original) return null;
  
  const forked = {
    ...original,
    id: `${scenarioId}-fork-${Date.now()}`,
    name: newName || `${original.name} (مفرع)`,
    createdAt: new Date().toISOString(),
    sourceVersion: original.sourceVersion,
    isFork: true,
    parentId: scenarioId,
  };
  
  return forked;
}