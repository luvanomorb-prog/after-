// frontend/src/lib/future-self/branching.js

/**
 * محرك التفرع
 * يقوم بإنشاء وإدارة فروع سيناريوهات "ماذا لو" المختلفة
 */
export class BranchEngine {
  constructor(futureSelf, options = {}) {
    this.futureSelf = futureSelf;
    this.options = {
      maxBranches: 10,
      maxBranchDepth: 3,
      minConfidence: 0.3,
      ...options
    };
    
    // الفروع الرئيسية
    this.branches = [];
    this.activeBranch = null;
    this.branchHistory = [];
    this.branchTree = this.createBranchTree();
    
    // تهيئة المحرك
    this.initialize();
  }

  /**
   * تهيئة المحرك
   */
  initialize() {
    // إنشاء الفروع الأساسية
    this.createInitialBranches();
  }

  /**
   * إنشاء شجرة الفروع
   */
  createBranchTree() {
    return {
      root: {
        id: 'root',
        name: 'السيناريو الرئيسي',
        description: 'المسار الأساسي للمحاكاة',
        children: [],
        level: 0
      }
    };
  }

  /**
   * إنشاء الفروع الأولية
   */
  createInitialBranches() {
    const initialBranches = [
      {
        id: 'branch-career-shift',
        name: 'تغيير المسار المهني',
        description: 'ماذا لو غيرت مسارك المهني بالكامل؟',
        type: 'career',
        priority: 'high',
        assumptions: [
          'تستعد للتغيير الكبير',
          'تقبل المخاطر المهنية',
          'تستثمر في مهارات جديدة'
        ],
        consequences: [
          'تغيير في الدخل',
          'شبكة علاقات جديدة',
          'تحديات مهنية مختلفة'
        ],
        timeline: [
          { year: 2028, event: 'بداية التغيير' },
          { year: 2030, event: 'تثبيت المسار الجديد' },
          { year: 2033, event: 'تطور ونضج' }
        ],
        uncertainty: 0.7
      },
      {
        id: 'branch-relocation',
        name: 'الانتقال الجغرافي',
        description: 'ماذا لو انتقلت إلى مدينة أو دولة جديدة؟',
        type: 'location',
        priority: 'high',
        assumptions: [
          'تستعد للانتقال',
          'تتقبل ثقافة جديدة',
          'تبني حياة جديدة'
        ],
        consequences: [
          'تغيير في نمط الحياة',
          'علاقات جديدة',
          'فرص مختلفة'
        ],
        timeline: [
          { year: 2028, event: 'قرار الانتقال' },
          { year: 2030, event: 'التكيف مع المكان الجديد' },
          { year: 2033, event: 'استقرار في المكان الجديد' }
        ],
        uncertainty: 0.8
      },
      {
        id: 'branch-lifestyle-change',
        name: 'تغيير نمط الحياة',
        description: 'ماذا لو غيرت نمط حياتك بشكل جذري؟',
        type: 'lifestyle',
        priority: 'medium',
        assumptions: [
          'تركز على الصحة والرفاهية',
          'تغير الأولويات اليومية',
          'تبني عادات جديدة'
        ],
        consequences: [
          'تحسن في الصحة',
          'تغيير في الروتين',
          'تأثير على العلاقات'
        ],
        timeline: [
          { year: 2028, event: 'بداية التغيير' },
          { year: 2030, event: 'تثبيت العادات الجديدة' }
        ],
        uncertainty: 0.5
      },
      {
        id: 'branch-relationship',
        name: 'تغيير العلاقات',
        description: 'ماذا لو تغيرت علاقاتك الرئيسية؟',
        type: 'relationship',
        priority: 'high',
        assumptions: [
          'تفتح لعلاقات جديدة',
          'تعيد تقييم العلاقات الحالية',
          'تبني شبكة دعم جديدة'
        ],
        consequences: [
          'تغيير في الدعم الاجتماعي',
          'تأثير عاطفي',
          'فرص جديدة'
        ],
        timeline: [
          { year: 2028, event: 'تغيير في العلاقات' },
          { year: 2030, event: 'استقرار العلاقات الجديدة' }
        ],
        uncertainty: 0.9
      }
    ];

    initialBranches.forEach(branch => {
      this.addBranch(branch);
    });
  }

  /**
   * إضافة فرع جديد
   */
  addBranch(branchData) {
    const branch = {
      id: branchData.id || `branch-${Date.now()}`,
      name: branchData.name || 'فرع جديد',
      description: branchData.description || 'سيناريو بديل',
      type: branchData.type || 'general',
      priority: branchData.priority || 'medium',
      assumptions: branchData.assumptions || [],
      consequences: branchData.consequences || [],
      timeline: branchData.timeline || [],
      uncertainty: branchData.uncertainty || 0.5,
      parentId: branchData.parentId || 'root',
      children: [],
      level: branchData.level || 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active',
      metadata: branchData.metadata || {}
    };

    // التحقق من الحد الأقصى للفروع
    if (this.branches.length >= this.options.maxBranches) {
      throw new Error('تم الوصول إلى الحد الأقصى لعدد الفروع');
    }

    // إضافة الفرع
    this.branches.push(branch);
    
    // إضافة إلى شجرة الفروع
    if (branch.parentId === 'root') {
      this.branchTree.root.children.push(branch.id);
    } else {
      const parent = this.branches.find(b => b.id === branch.parentId);
      if (parent) {
        parent.children.push(branch.id);
      }
    }

    return branch;
  }

  /**
   * إنشاء فرع من سؤال "ماذا لو"
   */
  createBranchFromQuestion(question, context = {}) {
    // تحليل السؤال
    const analysis = this.analyzeWhatIfQuestion(question);
    
    // توليد الفرع
    const branch = {
      id: `branch-${Date.now()}`,
      name: this.generateBranchName(analysis),
      description: question,
      type: analysis.type || 'general',
      priority: analysis.priority || 'medium',
      assumptions: this.generateAssumptions(analysis),
      consequences: this.generateConsequences(analysis),
      timeline: this.generateTimeline(analysis, context.targetYear),
      uncertainty: analysis.uncertainty || 0.6,
      parentId: context.parentId || this.activeBranch?.id || 'root',
      level: (context.level || 0) + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active',
      metadata: {
        question: question,
        analysis: analysis,
        context: context
      }
    };

    // إضافة الفرع
    const newBranch = this.addBranch(branch);
    
    // تحديث الفرع النشط
    this.activeBranch = newBranch;
    
    return newBranch;
  }

  /**
   * تحليل سؤال "ماذا لو"
   */
  analyzeWhatIfQuestion(question) {
    const analysis = {
      type: 'general',
      priority: 'medium',
      uncertainty: 0.5,
      keywords: [],
      themes: []
    };

    // الكلمات المفتاحية
    const keywords = question.split(' ');
    analysis.keywords = keywords;

    // تحديد النوع
    const careerKeywords = ['مهنة', 'عمل', 'وظيفة', 'مشروع', 'شركة'];
    const locationKeywords = ['سفر', 'انتقال', 'مدينة', 'دولة', 'هجرة'];
    const relationshipKeywords = ['علاقة', 'زواج', 'صداقة', 'عائلة', 'حب'];
    const lifestyleKeywords = ['صحة', 'رياضة', 'أكل', 'نوم', 'روتين'];

    if (careerKeywords.some(k => question.includes(k))) {
      analysis.type = 'career';
      analysis.priority = 'high';
      analysis.uncertainty = 0.7;
    } else if (locationKeywords.some(k => question.includes(k))) {
      analysis.type = 'location';
      analysis.priority = 'high';
      analysis.uncertainty = 0.8;
    } else if (relationshipKeywords.some(k => question.includes(k))) {
      analysis.type = 'relationship';
      analysis.priority = 'high';
      analysis.uncertainty = 0.9;
    } else if (lifestyleKeywords.some(k => question.includes(k))) {
      analysis.type = 'lifestyle';
      analysis.priority = 'medium';
      analysis.uncertainty = 0.5;
    }

    // تحديد الموضوعات
    const themes = [];
    const themeMap = {
      'career': ['تطوير مهني', 'تغيير مسار', 'فرص جديدة'],
      'location': ['تغيير مكان', 'ثقافة جديدة', 'تكيف'],
      'relationship': ['علاقات', 'تواصل', 'دعم اجتماعي'],
      'lifestyle': ['صحة', 'رفاهية', 'توازن']
    };

    if (analysis.type && themeMap[analysis.type]) {
      analysis.themes = themeMap[analysis.type];
    }

    return analysis;
  }

  /**
   * توليد اسم الفرع
   */
  generateBranchName(analysis) {
    const nameMap = {
      'career': 'تغيير المسار المهني',
      'location': 'الانتقال الجغرافي',
      'relationship': 'تغيير العلاقات',
      'lifestyle': 'تغيير نمط الحياة',
      'general': 'مسار بديل'
    };

    return nameMap[analysis.type] || nameMap.general;
  }

  /**
   * توليد افتراضات الفرع
   */
  generateAssumptions(analysis) {
    const assumptionMap = {
      'career': [
        'تستعد للتغيير المهني',
        'تقبل المخاطر المحسوبة',
        'تستثمر في تطوير المهارات',
        'تبني شبكة علاقات مهنية جديدة'
      ],
      'location': [
        'تستعد للانتقال',
        'تتقبل ثقافة جديدة',
        'تبني حياة اجتماعية جديدة',
        'تتعلم لغة أو مهارات جديدة'
      ],
      'relationship': [
        'تفتح لعلاقات جديدة',
        'تعيد تقييم العلاقات الحالية',
        'تبني شبكة دعم جديدة',
        'تستثمر في العلاقات المهمة'
      ],
      'lifestyle': [
        'تغير الأولويات اليومية',
        'تبني عادات صحية جديدة',
        'تخصص وقت للرفاهية',
        'تركز على التوازن الشخصي'
      ]
    };

    return assumptionMap[analysis.type] || [
      'تتبنى هذا التغيير',
      'تتقبل العواقب',
      'تبقى منفتحاً على الاحتمالات'
    ];
  }

  /**
   * توليد عواقب الفرع
   */
  generateConsequences(analysis) {
    const consequenceMap = {
      'career': [
        'تغيير في الدخل المهني',
        'شبكة علاقات مهنية جديدة',
        'تحديات مهنية مختلفة',
        'فرص للنمو والتطور'
      ],
      'location': [
        'تغيير في نمط الحياة',
        'علاقات وصداقات جديدة',
        'تحديات التكيف الثقافي',
        'فرص وخبرات جديدة'
      ],
      'relationship': [
        'دعم اجتماعي مختلف',
        'تأثير عاطفي',
        'تغيير في الأولويات',
        'فرص للنمو الشخصي'
      ],
      'lifestyle': [
        'تحسن في الصحة والرفاهية',
        'تغيير في الروتين اليومي',
        'تأثير على الإنتاجية',
        'توازن أفضل بين الحياة والعمل'
      ]
    };

    return consequenceMap[analysis.type] || [
      'تغيير في المسار',
      'تحديات جديدة',
      'فرص غير متوقعة'
    ];
  }

  /**
   * توليد الجدول الزمني
   */
  generateTimeline(analysis, targetYear = 2040) {
    const currentYear = new Date().getFullYear();
    const timeline = [];

    const events = {
      'career': [
        { year: currentYear + 2, event: 'بداية التغيير المهني' },
        { year: currentYear + 4, event: 'تثبيت المسار الجديد' },
        { year: currentYear + 7, event: 'نضج وتطور مهني' }
      ],
      'location': [
        { year: currentYear + 1, event: 'قرار الانتقال' },
        { year: currentYear + 3, event: 'التكيف مع المكان الجديد' },
        { year: currentYear + 5, event: 'استقرار في المكان الجديد' }
      ],
      'relationship': [
        { year: currentYear + 1, event: 'تغيير في العلاقات' },
        { year: currentYear + 3, event: 'بناء علاقات جديدة' },
        { year: currentYear + 5, event: 'استقرار العلاقات' }
      ],
      'lifestyle': [
        { year: currentYear + 1, event: 'بداية التغيير' },
        { year: currentYear + 3, event: 'تثبيت العادات الجديدة' },
        { year: currentYear + 5, event: 'نضج نمط الحياة' }
      ]
    };

    const selectedEvents = events[analysis.type] || events['career'];
    selectedEvents.forEach(e => {
      if (e.year <= targetYear) {
        timeline.push(e);
      }
    });

    return timeline;
  }

  /**
   * حساب مستوى عدم اليقين
   */
  calculateBranchUncertainty(branch) {
    let uncertainty = branch.uncertainty || 0.5;
    
    // زيادة عدم اليقين مع العمق
    uncertainty += (branch.level - 1) * 0.1;
    
    // زيادة عدم اليقين مع عدد الافتراضات
    uncertainty += (branch.assumptions.length / 10);
    
    // تحديد النوع
    if (branch.type === 'relationship') uncertainty += 0.1;
    if (branch.type === 'location') uncertainty += 0.1;
    
    return Math.min(uncertainty, 1);
  }

  /**
   * الحصول على الفروع حسب النوع
   */
  getBranchesByType(type) {
    return this.branches.filter(b => b.type === type);
  }

  /**
   * الحصول على الفروع حسب الأولوية
   */
  getBranchesByPriority(priority) {
    return this.branches.filter(b => b.priority === priority);
  }

  /**
   * الحصول على الفروع النشطة
   */
  getActiveBranches() {
    return this.branches.filter(b => b.status === 'active');
  }

  /**
   * الحصول على فرع معين
   */
  getBranch(id) {
    return this.branches.find(b => b.id === id);
  }

  /**
   * تحديث فرع
   */
  updateBranch(id, updates) {
    const branch = this.getBranch(id);
    if (!branch) return null;
    
    Object.assign(branch, updates);
    branch.updatedAt = new Date().toISOString();
    
    return branch;
  }

  /**
   * حذف فرع
   */
  deleteBranch(id) {
    const index = this.branches.findIndex(b => b.id === id);
    if (index === -1) return false;
    
    // حذف الفروع الفرعية
    const branch = this.branches[index];
    branch.children.forEach(childId => {
      this.deleteBranch(childId);
    });
    
    this.branches.splice(index, 1);
    return true;
  }

  /**
   * تفعيل فرع
   */
  activateBranch(id) {
    const branch = this.getBranch(id);
    if (!branch) return null;
    
    // إلغاء تنشيط الفرع الحالي
    if (this.activeBranch) {
      this.activeBranch.status = 'inactive';
    }
    
    // تفعيل الفرع الجديد
    branch.status = 'active';
    this.activeBranch = branch;
    this.branchHistory.push({
      branchId: branch.id,
      activatedAt: new Date().toISOString()
    });
    
    return branch;
  }

  /**
   * مقارنة فروع
   */
  compareBranches(branchId1, branchId2) {
    const branch1 = this.getBranch(branchId1);
    const branch2 = this.getBranch(branchId2);
    
    if (!branch1 || !branch2) return null;
    
    return {
      differences: {
        assumptions: this.compareArrays(branch1.assumptions, branch2.assumptions),
        consequences: this.compareArrays(branch1.consequences, branch2.consequences),
        timeline: this.compareTimelines(branch1.timeline, branch2.timeline)
      },
      uncertainty: {
        branch1: this.calculateBranchUncertainty(branch1),
        branch2: this.calculateBranchUncertainty(branch2)
      },
      complexity: {
        branch1: this.calculateBranchComplexity(branch1),
        branch2: this.calculateBranchComplexity(branch2)
      }
    };
  }

  /**
   * مقارنة مصفوفتين
   */
  compareArrays(arr1, arr2) {
    const only1 = arr1.filter(item => !arr2.includes(item));
    const only2 = arr2.filter(item => !arr1.includes(item));
    const both = arr1.filter(item => arr2.includes(item));
    
    return { only1, only2, both };
  }

  /**
   * مقارنة الجداول الزمنية
   */
  compareTimelines(tl1, tl2) {
    const only1 = tl1.filter(e => !tl2.some(t => t.year === e.year && t.event === e.event));
    const only2 = tl2.filter(e => !tl1.some(t => t.year === e.year && t.event === e.event));
    const both = tl1.filter(e => tl2.some(t => t.year === e.year && t.event === e.event));
    
    return { only1, only2, both };
  }

  /**
   * حساب تعقيد الفرع
   */
  calculateBranchComplexity(branch) {
    let complexity = 0;
    
    // عدد الافتراضات
    complexity += branch.assumptions.length * 0.2;
    
    // عدد العواقب
    complexity += branch.consequences.length * 0.2;
    
    // طول الجدول الزمني
    complexity += branch.timeline.length * 0.1;
    
    // العمق
    complexity += branch.level * 0.1;
    
    return Math.min(complexity, 1);
  }

  /**
   * الحصول على شجرة الفروع
   */
  getBranchTree() {
    return this.buildTree('root');
  }

  /**
   * بناء شجرة الفروع
   */
  buildTree(nodeId) {
    if (nodeId === 'root') {
      const children = this.branchTree.root.children.map(id => this.buildTree(id));
      return {
        ...this.branchTree.root,
        children
      };
    }
    
    const branch = this.getBranch(nodeId);
    if (!branch) return null;
    
    const children = branch.children.map(id => this.buildTree(id));
    return {
      ...branch,
      children
    };
  }

  /**
   * الحصول على الإحصائيات
   */
  getStatistics() {
    const types = {};
    const priorities = { high: 0, medium: 0, low: 0 };
    let totalUncertainty = 0;
    
    this.branches.forEach(branch => {
      types[branch.type] = (types[branch.type] || 0) + 1;
      priorities[branch.priority] = (priorities[branch.priority] || 0) + 1;
      totalUncertainty += this.calculateBranchUncertainty(branch);
    });
    
    return {
      total: this.branches.length,
      active: this.getActiveBranches().length,
      byType: types,
      byPriority: priorities,
      averageUncertainty: this.branches.length > 0 ? totalUncertainty / this.branches.length : 0,
      maxDepth: Math.max(...this.branches.map(b => b.level || 0)),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * تصدير الفروع
   */
  export() {
    return {
      branches: this.branches,
      activeBranch: this.activeBranch,
      branchHistory: this.branchHistory,
      branchTree: this.getBranchTree(),
      statistics: this.getStatistics(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * استيراد الفروع
   */
  import(data) {
    if (data.branches) {
      this.branches = data.branches;
      this.activeBranch = data.activeBranch || null;
      this.branchHistory = data.branchHistory || [];
    }
    return this;
  }

  /**
   * إعادة تعيين المحرك
   */
  reset() {
    this.branches = [];
    this.activeBranch = null;
    this.branchHistory = [];
    this.branchTree = this.createBranchTree();
    this.initialize();
    return this;
  }
}

/**
 * إنشاء محرك التفرع مع بيانات افتراضية
 */
export function createBranchEngine(futureSelf, options = {}) {
  return new BranchEngine(futureSelf, options);
}

/**
 * تحليل فروع السيناريو
 */
export function analyzeScenarioBranches(futureSelf) {
  const engine = new BranchEngine(futureSelf);
  return engine.getStatistics();
}

/**
 * حساب درجة التفرع
 */
export function calculateBranchingScore(branches) {
  if (!branches || branches.length === 0) return 0;
  
  const weights = { high: 3, medium: 2, low: 1 };
  const totalWeight = branches.reduce((sum, b) => {
    return sum + (weights[b.priority] || 1);
  }, 0);
  
  const maxWeight = branches.length * 3;
  return Math.min(totalWeight / maxWeight, 1);
}

/**
 * تصنيف كثافة التفرع
 */
export function classifyBranchingDensity(score) {
  if (score > 0.7) return 'مرتفع';
  if (score > 0.4) return 'متوسط';
  return 'منخفض';
}

/**
 * الحصول على توصيات للتفرع
 */
export function getBranchingRecommendations(branches) {
  const recommendations = [];
  
  const highPriorityBranches = branches.filter(b => b.priority === 'high');
  const relationshipBranches = branches.filter(b => b.type === 'relationship');
  
  if (highPriorityBranches.length > 3) {
    recommendations.push('التركيز على الفروع عالية الأولوية');
    recommendations.push('تحديد أولويات الفروع');
  }
  
  if (relationshipBranches.length === 0) {
    recommendations.push('استكشاف فروع العلاقات');
  }
  
  if (branches.length < 3) {
    recommendations.push('توسيع نطاق الفروع');
    recommendations.push('استكشاف سيناريوهات إضافية');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('الاستمرار في تطوير الفروع الحالية');
  }
  
  return recommendations;
}

// تصدير الوظائف المساعدة
export default BranchEngine;