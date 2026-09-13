// frontend/src/lib/future-self/engine.js

import { mockFutureSelf, mockSimulationWorld, mockConversationResponses } from './mock-data';

/**
 * بدء محاكاة المستقبل
 */
export function startFutureSimulation(scenarioId, targetYear, assumptions) {
  // في الإنتاج، سيكون هذا طلباً إلى الـ Backend
  
  const futureSelf = {
    ...mockFutureSelf,
    id: `future-self-${scenarioId}`,
    scenarioId,
    targetYear,
    simulationContext: {
      ...mockFutureSelf.simulationContext,
      targetYear,
      activeAssumptions: assumptions || mockFutureSelf.simulationContext.activeAssumptions
    }
  };
  
  return {
    futureSelf,
    world: mockSimulationWorld,
    conversation: {
      messages: [],
      startedAt: new Date().toISOString(),
      mode: 'reflect'
    }
  };
}

/**
 * توليد استجابة من الذات المستقبلية
 */
export function generateFutureResponse(message, context) {
  const { futureSelf, conversation } = context;
  
  // تحديد نمط الاستجابة
  let responseType = 'reflection';
  if (message.includes('لماذا') || message.includes('ماذا لو')) {
    responseType = 'challenge';
  } else if (message.includes('أفكر') || message.includes('ربما')) {
    responseType = 'reflection';
  }
  
  // اختيار استجابة من البيانات التجريبية
  const responses = mockConversationResponses[responseType] || mockConversationResponses.reflection;
  const response = responses[Math.floor(Math.random() * responses.length)];
  
  return {
    text: response,
    type: responseType,
    timestamp: new Date().toISOString(),
    delay: 1500 + Math.random() * 1000, // 1-2.5 ثانية
    uncertainty: futureSelf.uncertainty[Math.floor(Math.random() * futureSelf.uncertainty.length)]
  };
}

/**
 * توليد سيناريو "ماذا لو"
 */
export function generateWhatIfBranch(message, context) {
  const { futureSelf } = context;
  
  const branch = {
    id: `branch-${Date.now()}`,
    parentScenarioId: futureSelf.scenarioId,
    decision: message.replace('ماذا لو', '').trim(),
    assumptions: [
      'تفترض هذا التغيير الكبير',
      'تبنى العواقب المحتملة',
      'تقبل عدم اليقين'
    ],
    timeline: [
      {
        year: futureSelf.targetYear + 1,
        title: 'تغيير المسار',
        description: `تنفيذ قرار: ${message}`,
        type: 'decision',
        confidence: 0.5,
        source: 'simulation'
      },
      {
        year: futureSelf.targetYear + 5,
        title: 'نتائج أولية',
        description: 'تبدأ نتائج القرار بالظهور',
        type: 'outcome',
        confidence: 0.4,
        source: 'simulation'
      }
    ],
    consequences: [
      'تغيير في الأولويات',
      'علاقات جديدة أو مفقودة',
      'فرص وتحديات غير متوقعة'
    ],
    uncertainty: [
      'نتائج القرار',
      'توقيت التغيير',
      'تأثيرات غير مباشرة'
    ],
    createdAt: new Date().toISOString()
  };
  
  return branch;
}

/**
 * إنهاء المحاكاة
 */
export function endSimulation(sessionId) {
  return {
    sessionId,
    endedAt: new Date().toISOString(),
    summary: {
      duration: Math.floor(Math.random() * 900) + 300, // 5-20 دقيقة
      majorTopics: ['المهنة', 'الاستقلال', 'المخاطرة'],
      decisionsDiscussed: ['تغيير المسار المهني', 'الاستقلال المالي'],
      userReflections: 'لم يتم تسجيل بعد',
      chosenActions: ['بدء مشروع جديد', 'تطوير المهارات'],
      uncertainties: ['العلاقات', 'السوق']
    }
  };
}