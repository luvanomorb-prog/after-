// frontend/src/lib/future-self/uncertainty.js

/**
 * محرك تحليل عدم اليقين
 * يقوم بتحليل وتصنيف حالات عدم اليقين في السيناريو
 */
export class UncertaintyEngine {
  constructor(futureSelf, options = {}) {
    this.futureSelf = futureSelf;
    this.options = {
      minConfidence: 0.3,
      maxUncertaintyLevels: 10,
      ...options
    };
    
    // حالات عدم اليقين المكتشفة
    this.uncertainties = [];
    this.uncertaintySources = new Map();
    this.confidenceLevels = new Map();
    
    // تهيئة المحرك
    this.initialize();
  }

  /**
   * تهيئة المحرك بتحليل أولي
   */
  initialize() {
    this.analyzeAll();
  }

  /**
   * تحليل جميع مصادر عدم اليقين
   */
  analyzeAll() {
    this.uncertainties = [];
    
    // 1. تحليل عدم اليقين من البيانات المباشرة
    this.analyzeDirectUncertainties();
    
    // 2. تحليل عدم اليقين من الافتراضات
    this.analyzeAssumptionUncertainties();
    
    // 3. تحليل عدم اليقين من القرارات
    this.analyzeDecisionUncertainties();
    
    // 4. تحليل عدم اليقين من الذكريات
    this.analyzeMemoryUncertainties();
    
    // 5. تحليل عدم اليقين من المتغيرات الخارجية
    this.analyzeExternalUncertainties();
    
    // 6. تحليل عدم اليقين من التناقضات
    this.analyzeContradictionUncertainties();
    
    // 7. تحليل عدم اليقين الزمني
    this.analyzeTemporalUncertainties();
    
    // 8. تحليل عدم اليقين من العلاقات
    this.analyzeRelationshipUncertainties();
    
    // 9. تحليل عدم اليقين من الأهداف
    this.analyzeGoalUncertainties();
    
    // 10. تحليل عدم اليقين الشامل
    this.calculateOverallUncertainty();
    
    // ترتيب النتائج حسب الأهمية
    this.sortUncertainties();
    
    return this.uncertainties;
  }

  /**
   * تحليل عدم اليقين من البيانات المباشرة
   */
  analyzeDirectUncertainties() {
    if (!this.futureSelf) return;
    
    // عدم اليقين من القيم المباشرة
    if (this.futureSelf.uncertainty) {
      this.futureSelf.uncertainty.forEach(item => {
        this.addUncertainty({
          id: `direct-${Date.now()}-${Math.random()}`,
          description: item,
          category: 'direct',
          level: this.calculateUncertaintyLevel(item),
          source: 'user_data',
          impact: 'متوسط',
          confidence: 0.4,
          timestamp: new Date().toISOString()
        });
      });
    }
  }

  /**
   * تحليل عدم اليقين من الافتراضات
   */
  analyzeAssumptionUncertainties() {
    const assumptions = this.futureSelf?.simulationContext?.activeAssumptions || [];
    
    assumptions.forEach((assumption, index) => {
      const uncertaintyLevel = this.calculateAssumptionUncertainty(assumption);
      
      this.addUncertainty({
        id: `assumption-${index}-${Date.now()}`,
        description: `افتراض: ${assumption}`,
        category: 'assumption',
        level: uncertaintyLevel,
        source: 'simulation_context',
        impact: this.calculateAssumptionImpact(assumption),
        confidence: 0.7 - (uncertaintyLevel * 0.3),
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * تحليل عدم اليقين من القرارات
   */
  analyzeDecisionUncertainties() {
    const decisions = this.futureSelf?.decisions || [];
    
    decisions.forEach((decision, index) => {
      const uncertaintyLevel = decision.uncertainty || 0.5;
      
      this.addUncertainty({
        id: `decision-${index}-${Date.now()}`,
        description: `قرار: ${decision.description}`,
        category: 'decision',
        level: this.quantizeUncertainty(uncertaintyLevel),
        source: 'simulated_decision',
        impact: this.calculateDecisionImpact(decision),
        confidence: 0.6 - (uncertaintyLevel * 0.2),
        timestamp: new Date().toISOString(),
        relatedEvents: decision.consequences || []
      });
    });
  }

  /**
   * تحليل عدم اليقين من الذكريات
   */
  analyzeMemoryUncertainties() {
    const memories = this.futureSelf?.memory?.simulatedMemories || [];
    
    memories.forEach((memory, index) => {
      // التحقق من ثقة الذاكرة
      const confidence = this.calculateMemoryConfidence(memory);
      
      if (confidence < this.options.minConfidence) {
        this.addUncertainty({
          id: `memory-${index}-${Date.now()}`,
          description: `ذاكرة محاكاة: ${memory}`,
          category: 'memory',
          level: 'high',
          source: 'simulated_memory',
          impact: 'منخفض',
          confidence: confidence,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  /**
   * تحليل عدم اليقين من المتغيرات الخارجية
   */
  analyzeExternalUncertainties() {
    const externalFactors = [
      'ظروف السوق الاقتصادية',
      'التطورات التكنولوجية',
      'التغيرات الاجتماعية',
      'الأحداث العالمية',
      'الفرص غير المتوقعة'
    ];
    
    externalFactors.forEach((factor, index) => {
      const uncertaintyLevel = this.calculateExternalUncertainty(factor);
      
      this.addUncertainty({
        id: `external-${index}-${Date.now()}`,
        description: factor,
        category: 'external',
        level: uncertaintyLevel,
        source: 'world_context',
        impact: 'مرتفع',
        confidence: 0.2,
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * تحليل عدم اليقين من التناقضات
   */
  analyzeContradictionUncertainties() {
    const contradictions = this.futureSelf?.contradictions || [];
    
    contradictions.forEach((contradiction, index) => {
      this.addUncertainty({
        id: `contradiction-${index}-${Date.now()}`,
        description: `تناقض: ${contradiction.description || contradiction}`,
        category: 'contradiction',
        level: contradiction.severity === 'high' ? 'high' : 'medium',
        source: 'consistency_check',
        impact: 'مرتفع',
        confidence: 0.5,
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * تحليل عدم اليقين الزمني
   */
  analyzeTemporalUncertainties() {
    const currentYear = new Date().getFullYear();
    const targetYear = this.futureSelf?.targetYear || 2040;
    const timeGap = targetYear - currentYear;
    
    let level = 'low';
    if (timeGap > 30) level = 'high';
    else if (timeGap > 15) level = 'medium';
    
    this.addUncertainty({
      id: `temporal-${Date.now()}`,
      description: `فجوة زمنية ${timeGap} سنة إلى ${targetYear}`,
      category: 'temporal',
      level: level,
      source: 'time_projection',
      impact: 'مرتفع',
      confidence: 0.8 - (timeGap / 100),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * تحليل عدم اليقين من العلاقات
   */
  analyzeRelationshipUncertainties() {
    // العلاقات هي مصدر رئيسي لعدم اليقين
    const relationshipFactors = [
      'العلاقات الرومانسية',
      'الصداقات طويلة المدى',
      'العلاقات العائلية',
      'العلاقات المهنية',
      'الشبكات الاجتماعية'
    ];
    
    relationshipFactors.forEach((factor, index) => {
      this.addUncertainty({
        id: `relationship-${index}-${Date.now()}`,
        description: `${factor}: غير معروف`,
        category: 'relationship',
        level: 'high',
        source: 'social_context',
        impact: 'مرتفع',
        confidence: 0.1,
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * تحليل عدم اليقين من الأهداف
   */
  analyzeGoalUncertainties() {
    const goals = this.futureSelf?.goals || [];
    
    goals.forEach((goal, index) => {
      const uncertaintyLevel = this.calculateGoalUncertainty(goal);
      
      this.addUncertainty({
        id: `goal-${index}-${Date.now()}`,
        description: `هدف: ${goal}`,
        category: 'goal',
        level: uncertaintyLevel,
        source: 'user_goals',
        impact: 'متوسط',
        confidence: 0.5,
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * حساب مستوى عدم اليقين الكلي
   */
  calculateOverallUncertainty() {
    if (this.uncertainties.length === 0) {
      this.overallUncertainty = {
        level: 'low',
        score: 0.1,
        factors: []
      };
      return;
    }
    
    // حساب متوسط عدم اليقين
    const levelMap = { low: 1, medium: 2, high: 3 };
    const totalScore = this.uncertainties.reduce((sum, u) => {
      return sum + (levelMap[u.level] || 1);
    }, 0);
    
    const averageScore = totalScore / this.uncertainties.length;
    const normalizedScore = averageScore / 3;
    
    let level = 'low';
    if (normalizedScore > 0.7) level = 'high';
    else if (normalizedScore > 0.4) level = 'medium';
    
    this.overallUncertainty = {
      level: level,
      score: normalizedScore,
      factors: this.uncertainties.map(u => u.description).slice(0, 5)
    };
  }

  /**
   * إضافة حالة عدم يقين جديدة
   */
  addUncertainty(uncertainty) {
    // تجنب التكرار
    const exists = this.uncertainties.some(u => 
      u.description === uncertainty.description && 
      u.category === uncertainty.category
    );
    
    if (!exists) {
      this.uncertainties.push(uncertainty);
      this.uncertaintySources.set(uncertainty.id, uncertainty.source);
      this.confidenceLevels.set(uncertainty.id, uncertainty.confidence);
    }
  }

  /**
   * حساب مستوى عدم اليقين لنص معين
   */
  calculateUncertaintyLevel(text) {
    if (!text) return 'medium';
    
    const highUncertaintyWords = ['ربما', 'قد', 'احتمال', 'غير معروف', 'مجهول', 'غير مؤكد'];
    const mediumUncertaintyWords = ['أحياناً', 'أغلب', 'عادة', 'غالباً'];
    
    const lowerText = text.toLowerCase();
    
    for (const word of highUncertaintyWords) {
      if (lowerText.includes(word)) return 'high';
    }
    
    for (const word of mediumUncertaintyWords) {
      if (lowerText.includes(word)) return 'medium';
    }
    
    return 'low';
  }

  /**
   * حساب مستوى عدم اليقين لافتراض
   */
  calculateAssumptionUncertainty(assumption) {
    if (!assumption) return 'medium';
    
    // الافتراضات العامة عادة ما تكون متوسطة إلى عالية عدم اليقين
    const generalAssumptions = ['ربما', 'من المحتمل', 'قد', 'افترض'];
    
    for (const word of generalAssumptions) {
      if (assumption.includes(word)) return 'high';
    }
    
    return 'medium';
  }

  /**
   * حساب تأثير الافتراض
   */
  calculateAssumptionImpact(assumption) {
    if (!assumption) return 'متوسط';
    
    const highImpactWords = ['حياة', 'مهنة', 'علاقات', 'مال', 'صحة', 'مستقبل'];
    
    for (const word of highImpactWords) {
      if (assumption.includes(word)) return 'مرتفع';
    }
    
    return 'متوسط';
  }

  /**
   * حساب تأثير القرار
   */
  calculateDecisionImpact(decision) {
    if (!decision) return 'متوسط';
    
    const consequences = decision.consequences || [];
    if (consequences.length > 3) return 'مرتفع';
    if (consequences.length > 0) return 'متوسط';
    return 'منخفض';
  }

  /**
   * حساب ثقة الذاكرة
   */
  calculateMemoryConfidence(memory) {
    if (!memory) return 0.3;
    
    // ذكريات المحاكاة عادة ما تكون أقل ثقة
    const source = memory.source || 'simulated';
    if (source === 'simulated') return 0.3;
    if (source === 'real_user') return 0.8;
    return 0.5;
  }

  /**
   * حساب عدم اليقين الخارجي
   */
  calculateExternalUncertainty(factor) {
    if (!factor) return 'medium';
    
    const highUncertaintyFactors = ['عالمي', 'اقتصاد', 'سياسة', 'تكنولوجيا', 'مناخ'];
    const mediumUncertaintyFactors = ['محلي', 'اجتماعي', 'ثقافي'];
    
    for (const word of highUncertaintyFactors) {
      if (factor.includes(word)) return 'high';
    }
    
    for (const word of mediumUncertaintyFactors) {
      if (factor.includes(word)) return 'medium';
    }
    
    return 'low';
  }

  /**
   * حساب عدم يقين الهدف
   */
  calculateGoalUncertainty(goal) {
    if (!goal) return 'medium';
    
    const highUncertaintyGoals = ['غير معروف', 'مجهول', 'غير مؤكد', 'احتمال'];
    const lowUncertaintyGoals = ['محدد', 'واضح', 'دقيق', 'مباشر'];
    
    for (const word of highUncertaintyGoals) {
      if (goal.includes(word)) return 'high';
    }
    
    for (const word of lowUncertaintyGoals) {
      if (goal.includes(word)) return 'low';
    }
    
    return 'medium';
  }

  /**
   * تقسيم عدم اليقين إلى مستويات
   */
  quantizeUncertainty(value) {
    if (value < 0.3) return 'low';
    if (value < 0.7) return 'medium';
    return 'high';
  }

  /**
   * ترتيب حالات عدم اليقين حسب الأهمية
   */
  sortUncertainties() {
    const priorityMap = { high: 3, medium: 2, low: 1 };
    this.uncertainties.sort((a, b) => {
      return (priorityMap[b.level] || 0) - (priorityMap[a.level] || 0);
    });
  }

  /**
   * الحصول على حالات عدم اليقين حسب الفئة
   */
  getUncertaintiesByCategory(category) {
    return this.uncertainties.filter(u => u.category === category);
  }

  /**
   * الحصول على حالات عدم اليقين حسب المستوى
   */
  getUncertaintiesByLevel(level) {
    return this.uncertainties.filter(u => u.level === level);
  }

  /**
   * الحصول على حالات عدم اليقين عالية التأثير
   */
  getHighImpactUncertainties() {
    return this.uncertainties.filter(u => u.impact === 'مرتفع');
  }

  /**
   * الحصول على الإحصائيات
   */
  getStatistics() {
    const levels = { high: 0, medium: 0, low: 0 };
    const categories = {};
    
    this.uncertainties.forEach(u => {
      levels[u.level] = (levels[u.level] || 0) + 1;
      categories[u.category] = (categories[u.category] || 0) + 1;
    });
    
    return {
      total: this.uncertainties.length,
      byLevel: levels,
      byCategory: categories,
      overall: this.overallUncertainty,
      highImpact: this.getHighImpactUncertainties().length,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * الحصول على ملخص عدم اليقين
   */
  getSummary() {
    if (this.uncertainties.length === 0) {
      return {
        level: 'منخفض',
        description: 'لا توجد حالات عدم يقين مكتشفة',
        recommendations: ['السيناريو يبدو واضحاً نسبياً']
      };
    }
    
    const highCount = this.uncertainties.filter(u => u.level === 'high').length;
    const mediumCount = this.uncertainties.filter(u => u.level === 'medium').length;
    const lowCount = this.uncertainties.filter(u => u.level === 'low').length;
    
    let level = 'منخفض';
    let description = 'حالات عدم يقين محدودة';
    let recommendations = [];
    
    if (highCount > 3) {
      level = 'مرتفع';
      description = 'عدد كبير من حالات عدم اليقين';
      recommendations = [
        'مراجعة الافتراضات الرئيسية',
        'التركيز على المتغيرات الأكثر تأثيراً',
        'تطوير سيناريوهات بديلة'
      ];
    } else if (highCount > 0 || mediumCount > 3) {
      level = 'متوسط';
      description = 'حالات عدم يقين متعددة';
      recommendations = [
        'تحديد أولويات حالات عدم اليقين',
        'جمع معلومات إضافية',
        'توسيع نطاق التحليل'
      ];
    } else {
      recommendations = [
        'السيناريو مستقر نسبياً',
        'مراقبة المتغيرات الرئيسية'
      ];
    }
    
    return {
      level,
      description,
      counts: { high: highCount, medium: mediumCount, low: lowCount },
      total: this.uncertainties.length,
      recommendations,
      topUncertainties: this.uncertainties.slice(0, 3).map(u => u.description)
    };
  }

  /**
   * تحديث التحليل بناءً على بيانات جديدة
   */
  update(data) {
    if (data.futureSelf) {
      this.futureSelf = data.futureSelf;
    }
    return this.analyzeAll();
  }

  /**
   * تصدير حالات عدم اليقين
   */
  export() {
    return {
      uncertainties: this.uncertainties,
      overall: this.overallUncertainty,
      statistics: this.getStatistics(),
      summary: this.getSummary(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * استيراد حالات عدم اليقين
   */
  import(data) {
    if (data.uncertainties) {
      this.uncertainties = data.uncertainties;
      this.overallUncertainty = data.overall || this.overallUncertainty;
    }
    return this;
  }

  /**
   * إعادة تعيين المحرك
   */
  reset() {
    this.uncertainties = [];
    this.uncertaintySources = new Map();
    this.confidenceLevels = new Map();
    this.overallUncertainty = null;
    return this;
  }
}

/**
 * إنشاء محرك عدم اليقين مع بيانات افتراضية
 */
export function createUncertaintyEngine(futureSelf, options = {}) {
  return new UncertaintyEngine(futureSelf, options);
}

/**
 * تحليل عدم اليقين لسيناريو
 */
export function analyzeScenarioUncertainty(futureSelf, scenarioData = {}) {
  const engine = new UncertaintyEngine(futureSelf);
  engine.analyzeAll();
  return engine.getSummary();
}

/**
 * حساب درجة عدم اليقين الإجمالية
 */
export function calculateOverallUncertaintyScore(uncertainties) {
  if (!uncertainties || uncertainties.length === 0) return 0.1;
  
  const weights = { high: 3, medium: 2, low: 1 };
  const totalScore = uncertainties.reduce((sum, u) => {
    return sum + (weights[u.level] || 1);
  }, 0);
  
  const maxScore = uncertainties.length * 3;
  return Math.min(totalScore / maxScore, 1);
}

/**
 * تصنيف عدم اليقين
 */
export function classifyUncertainty(score) {
  if (score > 0.7) return 'high';
  if (score > 0.4) return 'medium';
  return 'low';
}

/**
 * الحصول على توصيات لمعالجة عدم اليقين
 */
export function getUncertaintyRecommendations(uncertainties) {
  const recommendations = [];
  
  const highUncertainties = uncertainties.filter(u => u.level === 'high');
  const externalUncertainties = uncertainties.filter(u => u.category === 'external');
  
  if (highUncertainties.length > 2) {
    recommendations.push('مراجعة الافتراضات الأساسية للسيناريو');
    recommendations.push('تطوير خطط بديلة للتعامل مع السيناريوهات المختلفة');
  }
  
  if (externalUncertainties.length > 0) {
    recommendations.push('مراقبة المتغيرات الخارجية المؤثرة');
    recommendations.push('البقاء على اطلاع بالتغيرات في البيئة المحيطة');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('الاستمرار في مراقبة تطور السيناريو');
  }
  
  return recommendations;
}

// تصدير الوظائف المساعدة
export default UncertaintyEngine;