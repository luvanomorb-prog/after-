// frontend/src/lib/future-self/consistency.js

/**
 * محرك تحليل الاتساق والتناقضات
 * يقوم بتحليل وتصنيف التناقضات بين مختلف جوانب الذات المستقبلية
 */
export class ConsistencyEngine {
  constructor(futureSelf, options = {}) {
    this.futureSelf = futureSelf;
    this.options = {
      minConfidence: 0.3,
      maxContradictions: 20,
      severityThresholds: {
        high: 0.7,
        medium: 0.4,
        low: 0.2
      },
      ...options
    };
    
    // التناقضات المكتشفة
    this.contradictions = [];
    this.contradictionSources = new Map();
    this.resolvedContradictions = [];
    this.consistencyScore = 1.0;
    
    // تهيئة المحرك
    this.initialize();
  }

  /**
   * تهيئة المحرك بتحليل أولي
   */
  initialize() {
    this.detectAll();
  }

  /**
   * الكشف عن جميع التناقضات
   */
  detectAll() {
    this.contradictions = [];
    
    // 1. تناقضات القيم
    this.detectValueContradictions();
    
    // 2. تناقضات الأهداف
    this.detectGoalContradictions();
    
    // 3. تناقضات القرارات
    this.detectDecisionContradictions();
    
    // 4. تناقضات المعتقدات
    this.detectBeliefContradictions();
    
    // 5. تناقضات العادات
    this.detectHabitContradictions();
    
    // 6. تناقضات الذكريات
    this.detectMemoryContradictions();
    
    // 7. تناقضات الافتراضات
    this.detectAssumptionContradictions();
    
    // 8. تناقضات الزمن
    this.detectTemporalContradictions();
    
    // 9. تناقضات العلاقات
    this.detectRelationshipContradictions();
    
    // 10. تناقضات التجارب
    this.detectExperienceContradictions();
    
    // 11. تناقضات الشخصية
    this.detectPersonalityContradictions();
    
    // 12. تناقضات العالم
    this.detectWorldContradictions();
    
    // حساب درجة الاتساق
    this.calculateConsistencyScore();
    
    // ترتيب التناقضات حسب الشدة
    this.sortContradictions();
    
    return this.contradictions;
  }

  /**
   * الكشف عن تناقضات القيم
   */
  detectValueContradictions() {
    const values = this.futureSelf?.dominantValues || [];
    
    // أزواج القيم المتضاربة
    const conflictingPairs = [
      ['الحرية', 'الاستقرار'],
      ['المغامرة', 'الأمان'],
      ['الاستقلال', 'الانتماء'],
      ['الإنجاز', 'الراحة'],
      ['المخاطرة', 'الحذر'],
      ['التغيير', 'الثبات'],
      ['السرعة', 'الدقة'],
      ['الكمية', 'الجودة'],
      ['الفردية', 'الجماعية']
    ];
    
    conflictingPairs.forEach(([value1, value2]) => {
      if (values.includes(value1) && values.includes(value2)) {
        this.addContradiction({
          type: 'value_conflict',
          description: `قيمة "${value1}" تتعارض مع قيمة "${value2}"`,
          severity: this.calculateValueConflictSeverity(value1, value2),
          dimensions: [value1, value2],
          category: 'values',
          impact: 'مرتفع',
          source: 'value_analysis',
          confidence: 0.8,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  /**
   * الكشف عن تناقضات الأهداف
   */
  detectGoalContradictions() {
    const goals = this.futureSelf?.goals || [];
    
    // أهداف متضاربة شائعة
    const goalPatterns = [
      { goal1: 'الاستقلال المالي', goal2: 'الأمان الوظيفي' },
      { goal1: 'السفر', goal2: 'الاستقرار' },
      { goal1: 'النمو المهني', goal2: 'التوازن الشخصي' },
      { goal1: 'الثراء', goal2: 'البساطة' },
      { goal1: 'الشهرة', goal2: 'الخصوصية' }
    ];
    
    goalPatterns.forEach(({ goal1, goal2 }) => {
      if (goals.includes(goal1) && goals.includes(goal2)) {
        this.addContradiction({
          type: 'goal_conflict',
          description: `هدف "${goal1}" يتعارض مع هدف "${goal2}"`,
          severity: 'medium',
          dimensions: [goal1, goal2],
          category: 'goals',
          impact: 'مرتفع',
          source: 'goal_analysis',
          confidence: 0.7,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  /**
   * الكشف عن تناقضات القرارات
   */
  detectDecisionContradictions() {
    const decisions = this.futureSelf?.decisions || [];
    
    for (let i = 0; i < decisions.length; i++) {
      for (let j = i + 1; j < decisions.length; j++) {
        const d1 = decisions[i];
        const d2 = decisions[j];
        
        // التحقق من تناقض القرارات
        if (this.areDecisionsConflicting(d1, d2)) {
          this.addContradiction({
            type: 'decision_conflict',
            description: `قرار "${d1.description}" يتعارض مع قرار "${d2.description}"`,
            severity: 'medium',
            dimensions: [d1.description, d2.description],
            category: 'decisions',
            impact: 'متوسط',
            source: 'decision_analysis',
            confidence: 0.6,
            timestamp: new Date().toISOString(),
            relatedEvents: [d1.id, d2.id]
          });
        }
      }
    }
  }

  /**
   * الكشف عن تناقضات المعتقدات
   */
  detectBeliefContradictions() {
    const beliefs = this.futureSelf?.beliefs || [];
    
    // أنماط المعتقدات المتضاربة
    const beliefPatterns = [
      { belief1: 'النجاح يتطلب المخاطرة', belief2: 'الأمان أهم من النجاح' },
      { belief1: 'التغيير ضروري', belief2: 'الثبات أفضل' },
      { belief1: 'العمل الجاد يكفي', belief2: 'الحظ أهم من العمل' },
      { belief1: 'المال لا يشتري السعادة', belief2: 'المال أساس السعادة' }
    ];
    
    beliefPatterns.forEach(({ belief1, belief2 }) => {
      if (beliefs.includes(belief1) && beliefs.includes(belief2)) {
        this.addContradiction({
          type: 'belief_conflict',
          description: `اعتقاد "${belief1}" يتعارض مع اعتقاد "${belief2}"`,
          severity: 'high',
          dimensions: [belief1, belief2],
          category: 'beliefs',
          impact: 'مرتفع',
          source: 'belief_analysis',
          confidence: 0.9,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  /**
   * الكشف عن تناقضات العادات
   */
  detectHabitContradictions() {
    const habits = this.futureSelf?.habits || [];
    
    const habitPatterns = [
      { habit1: 'الاستيقاظ مبكراً', habit2: 'السهر' },
      { habit1: 'التخطيط اليومي', habit2: 'العفوية' },
      { habit1: 'القراءة', habit2: 'مشاهدة التلفاز' }
    ];
    
    habitPatterns.forEach(({ habit1, habit2 }) => {
      if (habits.includes(habit1) && habits.includes(habit2)) {
        this.addContradiction({
          type: 'habit_conflict',
          description: `عادة "${habit1}" تتعارض مع عادة "${habit2}"`,
          severity: 'low',
          dimensions: [habit1, habit2],
          category: 'habits',
          impact: 'منخفض',
          source: 'habit_analysis',
          confidence: 0.5,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  /**
   * الكشف عن تناقضات الذكريات
   */
  detectMemoryContradictions() {
    const inheritedMemories = this.futureSelf?.memory?.inheritedMemories || [];
    const simulatedMemories = this.futureSelf?.memory?.simulatedMemories || [];
    
    // التحقق من تناقض الذكريات الحقيقية مع المحاكاة
    inheritedMemories.forEach(inherited => {
      simulatedMemories.forEach(simulated => {
        if (this.areMemoriesConflicting(inherited, simulated)) {
          this.addContradiction({
            type: 'memory_conflict',
            description: `ذاكرة حقيقية "${inherited}" تتعارض مع ذاكرة محاكاة "${simulated}"`,
            severity: 'high',
            dimensions: [inherited, simulated],
            category: 'memories',
            impact: 'مرتفع',
            source: 'memory_analysis',
            confidence: 0.7,
            timestamp: new Date().toISOString()
          });
        }
      });
    });
  }

  /**
   * الكشف عن تناقضات الافتراضات
   */
  detectAssumptionContradictions() {
    const assumptions = this.futureSelf?.simulationContext?.activeAssumptions || [];
    
    for (let i = 0; i < assumptions.length; i++) {
      for (let j = i + 1; j < assumptions.length; j++) {
        if (this.areAssumptionsConflicting(assumptions[i], assumptions[j])) {
          this.addContradiction({
            type: 'assumption_conflict',
            description: `افتراض "${assumptions[i]}" يتعارض مع افتراض "${assumptions[j]}"`,
            severity: 'medium',
            dimensions: [assumptions[i], assumptions[j]],
            category: 'assumptions',
            impact: 'متوسط',
            source: 'assumption_analysis',
            confidence: 0.6,
            timestamp: new Date().toISOString()
          });
        }
      }
    }
  }

  /**
   * الكشف عن تناقضات الزمن
   */
  detectTemporalContradictions() {
    const experiences = this.futureSelf?.majorExperiences || [];
    
    // التحقق من التناقض الزمني (حدثان في نفس الوقت)
    for (let i = 0; i < experiences.length; i++) {
      for (let j = i + 1; j < experiences.length; j++) {
        if (experiences[i].year === experiences[j].year) {
          this.addContradiction({
            type: 'temporal_conflict',
            description: `حدثان في نفس السنة: "${experiences[i].title}" و "${experiences[j].title}"`,
            severity: 'medium',
            dimensions: [experiences[i].title, experiences[j].title],
            category: 'temporal',
            impact: 'متوسط',
            source: 'temporal_analysis',
            confidence: 0.7,
            timestamp: new Date().toISOString()
          });
        }
      }
    }
  }

  /**
   * الكشف عن تناقضات العلاقات
   */
  detectRelationshipContradictions() {
    // العلاقات معقدة وغالباً ما تحتوي على تناقضات
    this.addContradiction({
      type: 'relationship_uncertainty',
      description: 'العلاقات طويلة المدى غير واضحة في السيناريو',
      severity: 'medium',
      dimensions: ['العلاقات'],
      category: 'relationships',
      impact: 'مرتفع',
      source: 'relationship_analysis',
      confidence: 0.4,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * الكشف عن تناقضات التجارب
   */
  detectExperienceContradictions() {
    const experiences = this.futureSelf?.majorExperiences || [];
    
    // التحقق من تجارب متضاربة
    experiences.forEach(exp => {
      if (exp.type === 'career' && exp.effect?.includes('فشل')) {
        // تجربة فشل وظيفي قد تتعارض مع النجاح المهني
        const hasSuccess = experiences.some(e => 
          e.type === 'career' && e.effect?.includes('نجاح')
        );
        
        if (hasSuccess) {
          this.addContradiction({
            type: 'experience_conflict',
            description: `تجربة "${exp.title}" (فشل) تتعارض مع تجارب نجاح مهني أخرى`,
            severity: 'medium',
            dimensions: [exp.title],
            category: 'experiences',
            impact: 'متوسط',
            source: 'experience_analysis',
            confidence: 0.5,
            timestamp: new Date().toISOString()
          });
        }
      }
    });
  }

  /**
   * الكشف عن تناقضات الشخصية
   */
  detectPersonalityContradictions() {
    const personality = this.futureSelf?.personalityEvolution || [];
    
    // تغيرات شخصية مفاجئة قد تشير إلى تناقض
    for (let i = 0; i < personality.length - 1; i++) {
      const current = personality[i];
      const next = personality[i + 1];
      
      if (this.arePersonalityTraitsConflicting(current, next)) {
        this.addContradiction({
          type: 'personality_conflict',
          description: `تغيير شخصية مفاجئ: "${current}" → "${next}"`,
          severity: 'low',
          dimensions: [current, next],
          category: 'personality',
          impact: 'منخفض',
          source: 'personality_analysis',
          confidence: 0.3,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  /**
   * الكشف عن تناقضات العالم
   */
  detectWorldContradictions() {
    // تناقضات بين العالم المتوقع والعالم المحاكى
    this.addContradiction({
      type: 'world_uncertainty',
      description: 'البيئة الخارجية والتكنولوجيا غير محددة بوضوح',
      severity: 'low',
      dimensions: ['العالم الخارجي'],
      category: 'world',
      impact: 'متوسط',
      source: 'world_analysis',
      confidence: 0.3,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * إضافة تناقض جديد
   */
  addContradiction(contradiction) {
    // التحقق من التكرار
    const exists = this.contradictions.some(c => 
      c.description === contradiction.description &&
      c.type === contradiction.type
    );
    
    if (!exists && this.contradictions.length < this.options.maxContradictions) {
      this.contradictions.push(contradiction);
      this.contradictionSources.set(contradiction.type, contradiction.source);
    }
  }

  /**
   * حساب درجة الاتساق الإجمالية
   */
  calculateConsistencyScore() {
    if (this.contradictions.length === 0) {
      this.consistencyScore = 1.0;
      return;
    }
    
    // حساب الوزن بناءً على شدة التناقضات
    const severityWeights = { high: 3, medium: 2, low: 1 };
    const totalWeight = this.contradictions.reduce((sum, c) => {
      return sum + (severityWeights[c.severity] || 1);
    }, 0);
    
    const maxPossibleWeight = this.contradictions.length * 3;
    const consistencyLoss = Math.min(totalWeight / maxPossibleWeight, 1);
    
    this.consistencyScore = Math.max(1 - consistencyLoss, 0);
  }

  /**
   * ترتيب التناقضات حسب الشدة
   */
  sortContradictions() {
    const severityOrder = { high: 0, medium: 1, low: 2 };
    this.contradictions.sort((a, b) => {
      return (severityOrder[a.severity] || 2) - (severityOrder[b.severity] || 2);
    });
  }

  /**
   * التحقق من تناقض قرارين
   */
  areDecisionsConflicting(d1, d2) {
    if (!d1 || !d2) return false;
    
    // قرارات متضاربة إذا كانت تؤدي إلى نتائج متعاكسة
    const d1Consequences = d1.consequences || [];
    const d2Consequences = d2.consequences || [];
    
    const oppositePairs = [
      ['استقلال', 'اعتماد'],
      ['نمو', 'ثبات'],
      ['مخاطرة', 'أمان'],
      ['تغيير', 'استقرار']
    ];
    
    for (const [word1, word2] of oppositePairs) {
      const hasWord1 = d1Consequences.some(c => c.includes(word1));
      const hasWord2 = d2Consequences.some(c => c.includes(word2));
      
      if (hasWord1 && hasWord2) return true;
    }
    
    return false;
  }

  /**
   * التحقق من تناقض ذاكرتين
   */
  areMemoriesConflicting(m1, m2) {
    if (!m1 || !m2) return false;
    
    // ذاكرتان متضاربتان إذا كانتا تصفان نفس الفترة الزمنية بشكل مختلف
    const yearPattern = /\d{4}/;
    const year1 = m1.match(yearPattern)?.[0];
    const year2 = m2.match(yearPattern)?.[0];
    
    if (year1 && year2 && year1 === year2) {
      // نفس السنة، قد يكون هناك تناقض
      return true;
    }
    
    return false;
  }

  /**
   * التحقق من تناقض افتراضين
   */
  areAssumptionsConflicting(a1, a2) {
    if (!a1 || !a2) return false;
    
    const negations = ['لا', 'ليس', 'غير', 'بدون'];
    const a1Negated = negations.some(n => a1.includes(n));
    const a2Negated = negations.some(n => a2.includes(n));
    
    // إذا كان أحدهما منفياً والآخر غير منفي، قد يكون هناك تناقض
    return a1Negated !== a2Negated;
  }

  /**
   * التحقق من تناقض سمات الشخصية
   */
  arePersonalityTraitsConflicting(trait1, trait2) {
    if (!trait1 || !trait2) return false;
    
    const opposingTraits = [
      ['منفتح', 'منطوٍ'],
      ['متفائل', 'متشائم'],
      ['عاطفي', 'عقلاني'],
      ['مغامر', 'حذر'],
      ['اجتماعي', 'انعزالي']
    ];
    
    for (const [a, b] of opposingTraits) {
      if ((trait1.includes(a) && trait2.includes(b)) ||
          (trait1.includes(b) && trait2.includes(a))) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * حساب شدة تناقض القيم
   */
  calculateValueConflictSeverity(value1, value2) {
    // بعض تناقضات القيم أكثر خطورة من غيرها
    const highSeverityPairs = [
      ['الحرية', 'الاستقرار'],
      ['المغامرة', 'الأمان']
    ];
    
    for (const [a, b] of highSeverityPairs) {
      if ((value1 === a && value2 === b) || (value1 === b && value2 === a)) {
        return 'high';
      }
    }
    
    return 'medium';
  }

  /**
   * الحصول على التناقضات حسب الفئة
   */
  getContradictionsByCategory(category) {
    return this.contradictions.filter(c => c.category === category);
  }

  /**
   * الحصول على التناقضات حسب الشدة
   */
  getContradictionsBySeverity(severity) {
    return this.contradictions.filter(c => c.severity === severity);
  }

  /**
   * الحصول على التناقضات عالية التأثير
   */
  getHighImpactContradictions() {
    return this.contradictions.filter(c => c.impact === 'مرتفع');
  }

  /**
   * الحصول على الإحصائيات
   */
  getStatistics() {
    const severities = { high: 0, medium: 0, low: 0 };
    const categories = {};
    
    this.contradictions.forEach(c => {
      severities[c.severity] = (severities[c.severity] || 0) + 1;
      categories[c.category] = (categories[c.category] || 0) + 1;
    });
    
    return {
      total: this.contradictions.length,
      bySeverity: severities,
      byCategory: categories,
      consistencyScore: this.consistencyScore,
      highImpact: this.getHighImpactContradictions().length,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * الحصول على ملخص الاتساق
   */
  getSummary() {
    if (this.contradictions.length === 0) {
      return {
        status: 'متناسق',
        description: 'لا توجد تناقضات مكتشفة',
        score: 1.0,
        recommendations: ['السيناريو متسق بشكل جيد']
      };
    }
    
    const highCount = this.contradictions.filter(c => c.severity === 'high').length;
    const mediumCount = this.contradictions.filter(c => c.severity === 'medium').length;
    
    let status = 'متناسق جزئياً';
    let recommendations = [];
    
    if (highCount > 0) {
      status = 'غير متناسق';
      recommendations = [
        'مراجعة التناقضات عالية التأثير',
        'تعديل الافتراضات أو القيم المتضاربة',
        'إعادة تقييم القرارات الرئيسية'
      ];
    } else if (mediumCount > 0) {
      status = 'متناسق إلى حد ما';
      recommendations = [
        'مراجعة التناقضات المتوسطة',
        'توضيح بعض النقاط الغامضة',
        'تحديث المعلومات غير المؤكدة'
      ];
    } else {
      recommendations = [
        'الاستمرار في مراقبة التناقضات المحتملة',
        'تحديث التحليل عند تغيير البيانات'
      ];
    }
    
    return {
      status,
      description: `${this.contradictions.length} تناقض مكتشف`,
      score: this.consistencyScore,
      counts: { high: highCount, medium: mediumCount, low: this.contradictions.length - highCount - mediumCount },
      recommendations,
      topContradictions: this.contradictions.slice(0, 3).map(c => c.description)
    };
  }

  /**
   * حل تناقض
   */
  resolveContradiction(contradictionId) {
    const index = this.contradictions.findIndex(c => c.id === contradictionId);
    if (index !== -1) {
      const resolved = this.contradictions.splice(index, 1)[0];
      this.resolvedContradictions.push({
        ...resolved,
        resolvedAt: new Date().toISOString()
      });
      this.calculateConsistencyScore();
      return true;
    }
    return false;
  }

  /**
   * تحديث التحليل بناءً على بيانات جديدة
   */
  update(data) {
    if (data.futureSelf) {
      this.futureSelf = data.futureSelf;
    }
    return this.detectAll();
  }

  /**
   * تصدير التناقضات
   */
  export() {
    return {
      contradictions: this.contradictions,
      resolved: this.resolvedContradictions,
      statistics: this.getStatistics(),
      summary: this.getSummary(),
      consistencyScore: this.consistencyScore,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * استيراد التناقضات
   */
  import(data) {
    if (data.contradictions) {
      this.contradictions = data.contradictions;
      this.resolvedContradictions = data.resolved || [];
      this.consistencyScore = data.consistencyScore || 1.0;
    }
    return this;
  }

  /**
   * إعادة تعيين المحرك
   */
  reset() {
    this.contradictions = [];
    this.resolvedContradictions = [];
    this.contradictionSources = new Map();
    this.consistencyScore = 1.0;
    return this;
  }
}

/**
 * إنشاء محرك الاتساق مع بيانات افتراضية
 */
export function createConsistencyEngine(futureSelf, options = {}) {
  return new ConsistencyEngine(futureSelf, options);
}

/**
 * تحليل اتساق السيناريو
 */
export function analyzeScenarioConsistency(futureSelf) {
  const engine = new ConsistencyEngine(futureSelf);
  return engine.getSummary();
}

/**
 * حساب درجة الاتساق
 */
export function calculateConsistencyScore(contradictions) {
  if (!contradictions || contradictions.length === 0) return 1.0;
  
  const weights = { high: 3, medium: 2, low: 1 };
  const totalWeight = contradictions.reduce((sum, c) => {
    return sum + (weights[c.severity] || 1);
  }, 0);
  
  const maxWeight = contradictions.length * 3;
  const consistencyLoss = Math.min(totalWeight / maxWeight, 1);
  
  return Math.max(1 - consistencyLoss, 0);
}

/**
 * تصنيف الاتساق
 */
export function classifyConsistency(score) {
  if (score > 0.8) return 'متناسق';
  if (score > 0.5) return 'متناسق جزئياً';
  return 'غير متناسق';
}

/**
 * الحصول على توصيات لحل التناقضات
 */
export function getConsistencyRecommendations(contradictions) {
  const recommendations = [];
  
  const highContradictions = contradictions.filter(c => c.severity === 'high');
  const mediumContradictions = contradictions.filter(c => c.severity === 'medium');
  
  if (highContradictions.length > 0) {
    recommendations.push('حل التناقضات عالية التأثير أولاً');
    recommendations.push('مراجعة القيم والمعتقدات الأساسية');
    recommendations.push('إعادة تقييم القرارات المصيرية');
  }
  
  if (mediumContradictions.length > 0) {
    recommendations.push('معالجة التناقضات المتوسطة');
    recommendations.push('توضيح المعلومات غير المؤكدة');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('السيناريو متسق، استمر في المراقبة');
  }
  
  return recommendations;
}

// تصدير الوظائف المساعدة
export default ConsistencyEngine;