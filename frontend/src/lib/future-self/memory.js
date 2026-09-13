// frontend/src/lib/future-self/memory.js

/**
 * محرك الذاكرة
 * يقوم بإدارة وتنظيم وتصنيف الذكريات المختلفة للذات المستقبلية
 */
export class MemoryEngine {
  constructor(futureSelf, options = {}) {
    this.futureSelf = futureSelf;
    this.options = {
      maxMemoriesPerType: 50,
      minConfidence: 0.3,
      memoryRetentionDays: 365,
      ...options
    };
    
    // أنواع الذاكرة
    this.memoryTypes = {
      INHERITED: 'inherited',
      SIMULATED: 'simulated',
      CONVERSATION: 'conversation',
      EPISODIC: 'episodic',
      SEMANTIC: 'semantic',
      PROCEDURAL: 'procedural',
      EMOTIONAL: 'emotional',
      TEMPORAL: 'temporal'
    };
    
    // مخازن الذاكرة
    this.memories = {
      inherited: [],
      simulated: [],
      conversation: [],
      episodic: [],
      semantic: [],
      procedural: [],
      emotional: [],
      temporal: []
    };
    
    // فهارس الذاكرة
    this.memoryIndex = new Map();
    this.temporalIndex = new Map();
    this.categoryIndex = new Map();
    this.confidenceIndex = new Map();
    
    // تهيئة المحرك
    this.initialize();
  }

  /**
   * تهيئة المحرك
   */
  initialize() {
    this.loadMemories();
    this.buildIndexes();
    this.calculateConfidence();
  }

  /**
   * تحميل الذكريات من البيانات
   */
  loadMemories() {
    if (!this.futureSelf) return;

    // تحميل الذكريات الموروثة
    const inherited = this.futureSelf.memory?.inheritedMemories || [];
    inherited.forEach(memory => {
      this.addMemory({
        type: this.memoryTypes.INHERITED,
        content: memory,
        source: 'real_user',
        confidence: 0.8,
        timestamp: new Date().toISOString()
      });
    });

    // تحميل الذكريات المحاكاة
    const simulated = this.futureSelf.memory?.simulatedMemories || [];
    simulated.forEach(memory => {
      this.addMemory({
        type: this.memoryTypes.SIMULATED,
        content: memory,
        source: 'simulation',
        confidence: 0.4,
        timestamp: new Date().toISOString()
      });
    });

    // تحميل الذكريات من التجارب
    const experiences = this.futureSelf.majorExperiences || [];
    experiences.forEach(exp => {
      this.addMemory({
        type: this.memoryTypes.EPISODIC,
        content: `${exp.title}: ${exp.description}`,
        source: exp.source || 'simulation',
        confidence: exp.confidence || 0.5,
        timestamp: new Date(exp.year, 0, 1).toISOString(),
        metadata: {
          year: exp.year,
          type: exp.type,
          cause: exp.cause,
          effect: exp.effect
        }
      });
    });

    // تحميل ذكريات المحادثة
    const conversationMemories = this.futureSelf.memory?.conversationMemories || [];
    conversationMemories.forEach(memory => {
      this.addMemory({
        type: this.memoryTypes.CONVERSATION,
        content: memory,
        source: 'conversation',
        confidence: 0.6,
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * إضافة ذاكرة جديدة
   */
  addMemory(memoryData) {
    // التحقق من الحد الأقصى
    const typeCount = this.memories[memoryData.type]?.length || 0;
    if (typeCount >= this.options.maxMemoriesPerType) {
      // حذف أقدم ذاكرة
      this.memories[memoryData.type].shift();
    }

    const memory = {
      id: `mem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: memoryData.type || this.memoryTypes.SEMANTIC,
      content: memoryData.content,
      source: memoryData.source || 'unknown',
      confidence: memoryData.confidence || 0.5,
      timestamp: memoryData.timestamp || new Date().toISOString(),
      metadata: memoryData.metadata || {},
      tags: memoryData.tags || [],
      category: memoryData.category || 'general',
      accessCount: 0,
      lastAccessed: null,
      importance: memoryData.importance || this.calculateImportance(memoryData)
    };

    // إضافة إلى المخزن المناسب
    if (this.memories[memory.type]) {
      this.memories[memory.type].push(memory);
    } else {
      this.memories[memory.type] = [memory];
    }

    // تحديث الفهارس
    this.memoryIndex.set(memory.id, memory);
    this.updateCategoryIndex(memory);
    this.updateTemporalIndex(memory);

    // تحديث الثقة
    this.updateConfidence(memory);

    return memory;
  }

  /**
   * الحصول على ذاكرة
   */
  getMemory(id) {
    const memory = this.memoryIndex.get(id);
    if (memory) {
      memory.accessCount++;
      memory.lastAccessed = new Date().toISOString();
    }
    return memory;
  }

  /**
   * البحث عن ذكريات
   */
  searchMemories(query, options = {}) {
    const { types, sources, minConfidence, limit = 20, includeMetadata = false } = options;
    
    let results = [];

    // البحث في جميع الذكريات
    for (const [type, memories] of Object.entries(this.memories)) {
      // فلترة حسب النوع
      if (types && !types.includes(type)) continue;
      
      memories.forEach(memory => {
        // فلترة حسب المصدر
        if (sources && !sources.includes(memory.source)) return;
        
        // فلترة حسب الثقة
        if (minConfidence && memory.confidence < minConfidence) return;
        
        // البحث في المحتوى
        if (this.matchQuery(memory.content, query)) {
          results.push(includeMetadata ? memory : { id: memory.id, content: memory.content, type: memory.type });
        }
      });
    }

    // ترتيب حسب الأهمية
    results.sort((a, b) => {
      const scoreA = this.calculateRelevanceScore(a, query);
      const scoreB = this.calculateRelevanceScore(b, query);
      return scoreB - scoreA;
    });

    return results.slice(0, limit);
  }

  /**
   * البحث الدلالي
   */
  semanticSearch(query, options = {}) {
    const keywords = this.extractKeywords(query);
    const results = [];
    const allMemories = this.getAllMemories();

    allMemories.forEach(memory => {
      let score = 0;
      
      // حساب التشابه الدلالي
      keywords.forEach(keyword => {
        if (memory.content.includes(keyword)) {
          score += 2;
        }
        if (memory.tags && memory.tags.some(tag => tag.includes(keyword))) {
          score += 3;
        }
        if (memory.metadata && memory.metadata.type === keyword) {
          score += 4;
        }
      });

      // وزن حسب نوع الذاكرة
      const typeWeights = {
        [this.memoryTypes.INHERITED]: 1.0,
        [this.memoryTypes.EPISODIC]: 0.8,
        [this.memoryTypes.SEMANTIC]: 0.7,
        [this.memoryTypes.CONVERSATION]: 0.6,
        [this.memoryTypes.SIMULATED]: 0.5,
        [this.memoryTypes.EMOTIONAL]: 0.4,
        [this.memoryTypes.PROCEDURAL]: 0.3,
        [this.memoryTypes.TEMPORAL]: 0.3
      };

      score *= (typeWeights[memory.type] || 0.5);
      score *= (memory.confidence || 0.5);

      if (score > 0) {
        results.push({
          ...memory,
          score: score
        });
      }
    });

    return results.sort((a, b) => b.score - a.score);
  }

  /**
   * استرجاع ذكريات متعلقة بموضوع معين
   */
  getMemoriesByTopic(topic, options = {}) {
    const { types, limit = 10 } = options;
    const allMemories = this.getAllMemories();
    
    const filtered = allMemories.filter(memory => {
      if (types && !types.includes(memory.type)) return false;
      return this.isRelatedToTopic(memory, topic);
    });

    return filtered
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, limit);
  }

  /**
   * استرجاع ذكريات حسب الفترة الزمنية
   */
  getMemoriesByTimeRange(startDate, endDate, options = {}) {
    const { types, limit = 20 } = options;
    const allMemories = this.getAllMemories();
    
    const filtered = allMemories.filter(memory => {
      if (types && !types.includes(memory.type)) return false;
      
      const memoryDate = new Date(memory.timestamp);
      return memoryDate >= new Date(startDate) && memoryDate <= new Date(endDate);
    });

    return filtered.sort((a, b) => b.confidence - a.confidence).slice(0, limit);
  }

  /**
   * استرجاع ذكريات حسب المصدر
   */
  getMemoriesBySource(source, options = {}) {
    const { limit = 20 } = options;
    const allMemories = this.getAllMemories();
    
    return allMemories
      .filter(memory => memory.source === source)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, limit);
  }

  /**
   * الحصول على جميع الذكريات
   */
  getAllMemories() {
    const all = [];
    for (const [type, memories] of Object.entries(this.memories)) {
      all.push(...memories);
    }
    return all;
  }

  /**
   * الحصول على ذكريات حسب النوع
   */
  getMemoriesByType(type) {
    return this.memories[type] || [];
  }

  /**
   * الحصول على إحصائيات الذاكرة
   */
  getMemoryStatistics() {
    const stats = {
      total: 0,
      byType: {},
      bySource: {},
      byCategory: {},
      confidence: {
        high: 0,
        medium: 0,
        low: 0
      },
      temporal: {
        recent: 0,
        old: 0,
        simulated: 0
      }
    };

    const allMemories = this.getAllMemories();
    stats.total = allMemories.length;

    allMemories.forEach(memory => {
      // حسب النوع
      stats.byType[memory.type] = (stats.byType[memory.type] || 0) + 1;
      
      // حسب المصدر
      stats.bySource[memory.source] = (stats.bySource[memory.source] || 0) + 1;
      
      // حسب الفئة
      const category = memory.category || 'general';
      stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
      
      // حسب الثقة
      if (memory.confidence > 0.7) stats.confidence.high++;
      else if (memory.confidence > 0.4) stats.confidence.medium++;
      else stats.confidence.low++;
      
      // حسب الزمن
      const memoryDate = new Date(memory.timestamp);
      const daysOld = (Date.now() - memoryDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysOld < 30) stats.temporal.recent++;
      else if (memory.source === 'simulation') stats.temporal.simulated++;
      else stats.temporal.old++;
    });

    return stats;
  }

  /**
   * بناء الفهارس
   */
  buildIndexes() {
    const allMemories = this.getAllMemories();
    
    allMemories.forEach(memory => {
      this.memoryIndex.set(memory.id, memory);
      this.updateCategoryIndex(memory);
      this.updateTemporalIndex(memory);
    });
  }

  /**
   * تحديث فهرس الفئات
   */
  updateCategoryIndex(memory) {
    const category = memory.category || 'general';
    if (!this.categoryIndex.has(category)) {
      this.categoryIndex.set(category, []);
    }
    this.categoryIndex.get(category).push(memory.id);
  }

  /**
   * تحديث فهرس الزمن
   */
  updateTemporalIndex(memory) {
    const date = new Date(memory.timestamp);
    const year = date.getFullYear();
    const key = `${year}`;
    
    if (!this.temporalIndex.has(key)) {
      this.temporalIndex.set(key, []);
    }
    this.temporalIndex.get(key).push(memory.id);
  }

  /**
   * حساب الثقة
   */
  calculateConfidence() {
    const allMemories = this.getAllMemories();
    allMemories.forEach(memory => {
      this.updateConfidence(memory);
    });
  }

  /**
   * تحديث الثقة
   */
  updateConfidence(memory) {
    let confidence = memory.confidence || 0.5;
    
    // زيادة الثقة للذكريات الموروثة
    if (memory.source === 'real_user') confidence += 0.2;
    
    // زيادة الثقة للذكريات التي تم الوصول إليها كثيراً
    if (memory.accessCount > 5) confidence += 0.1;
    if (memory.accessCount > 10) confidence += 0.1;
    
    // نقص الثقة للذكريات القديمة
    const daysOld = (Date.now() - new Date(memory.timestamp).getTime()) / (1000 * 60 * 60 * 24);
    if (daysOld > 180) confidence -= 0.1;
    if (daysOld > 365) confidence -= 0.1;
    
    memory.confidence = Math.min(Math.max(confidence, 0.1), 1);
    
    return memory.confidence;
  }

  /**
   * حساب أهمية الذاكرة
   */
  calculateImportance(memoryData) {
    let importance = 0.5;
    
    // أهمية حسب المصدر
    if (memoryData.source === 'real_user') importance += 0.3;
    if (memoryData.source === 'simulation') importance += 0.1;
    
    // أهمية حسب النوع
    if (memoryData.type === this.memoryTypes.INHERITED) importance += 0.2;
    if (memoryData.type === this.memoryTypes.EPISODIC) importance += 0.2;
    
    // أهمية حسب المحتوى
    const emotionalWords = ['حب', 'خوف', 'فرح', 'حزن', 'غضب', 'سعادة', 'ألم'];
    emotionalWords.forEach(word => {
      if (memoryData.content.includes(word)) importance += 0.1;
    });
    
    return Math.min(Math.max(importance, 0.1), 1);
  }

  /**
   * حساب درجة الصلة
   */
  calculateRelevanceScore(memory, query) {
    let score = 0;
    const keywords = this.extractKeywords(query);
    
    keywords.forEach(keyword => {
      if (memory.content.includes(keyword)) score += 1;
      if (memory.tags?.some(tag => tag.includes(keyword))) score += 1.5;
      if (memory.metadata?.type === keyword) score += 2;
    });
    
    score *= (memory.confidence || 0.5);
    score *= (memory.importance || 0.5);
    
    return score;
  }

  /**
   * استخراج الكلمات المفتاحية
   */
  extractKeywords(text) {
    const stopWords = ['من', 'عن', 'في', 'على', 'إلى', 'مع', 'ما', 'هذا', 'ذلك', 'هي', 'هو'];
    return text
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2)
      .filter(word => !stopWords.includes(word));
  }

  /**
   * التحقق من مطابقة الاستعلام
   */
  matchQuery(content, query) {
    const keywords = this.extractKeywords(query);
    return keywords.some(keyword => content.toLowerCase().includes(keyword));
  }

  /**
   * التحقق من الصلة بالموضوع
   */
  isRelatedToTopic(memory, topic) {
    const keywords = this.extractKeywords(topic);
    return keywords.some(keyword => 
      memory.content.includes(keyword) ||
      memory.tags?.some(tag => tag.includes(keyword)) ||
      memory.metadata?.type === keyword
    );
  }

  /**
   * تحديث ذاكرة
   */
  updateMemory(id, updates) {
    const memory = this.memoryIndex.get(id);
    if (!memory) return null;
    
    Object.assign(memory, updates);
    memory.lastAccessed = new Date().toISOString();
    
    return memory;
  }

  /**
   * حذف ذاكرة
   */
  deleteMemory(id) {
    const memory = this.memoryIndex.get(id);
    if (!memory) return false;
    
    // حذف من المخزن
    const typeMemories = this.memories[memory.type];
    if (typeMemories) {
      const index = typeMemories.findIndex(m => m.id === id);
      if (index !== -1) {
        typeMemories.splice(index, 1);
      }
    }
    
    // حذف من الفهارس
    this.memoryIndex.delete(id);
    
    // حذف من فهرس الفئات
    const category = memory.category || 'general';
    const categoryMemories = this.categoryIndex.get(category);
    if (categoryMemories) {
      const index = categoryMemories.indexOf(id);
      if (index !== -1) {
        categoryMemories.splice(index, 1);
      }
    }
    
    return true;
  }

  /**
   * تنظيف الذكريات القديمة
   */
  cleanupOldMemories() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.options.memoryRetentionDays);
    
    let cleaned = 0;
    const allMemories = this.getAllMemories();
    
    allMemories.forEach(memory => {
      if (memory.source === 'simulation') {
        const memoryDate = new Date(memory.timestamp);
        if (memoryDate < cutoffDate) {
          this.deleteMemory(memory.id);
          cleaned++;
        }
      }
    });
    
    return cleaned;
  }

  /**
   * تصدير الذاكرة
   */
  exportMemory() {
    return {
      memories: this.getAllMemories(),
      statistics: this.getMemoryStatistics(),
      index: {
        categories: Array.from(this.categoryIndex.keys()),
        temporal: Array.from(this.temporalIndex.keys())
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * استيراد الذاكرة
   */
  importMemory(data) {
    if (data.memories) {
      data.memories.forEach(memory => {
        this.addMemory(memory);
      });
    }
    return this;
  }

  /**
   * إعادة تعيين المحرك
   */
  reset() {
    this.memories = {
      inherited: [],
      simulated: [],
      conversation: [],
      episodic: [],
      semantic: [],
      procedural: [],
      emotional: [],
      temporal: []
    };
    this.memoryIndex = new Map();
    this.temporalIndex = new Map();
    this.categoryIndex = new Map();
    this.confidenceIndex = new Map();
    
    this.initialize();
    return this;
  }
}

/**
 * إنشاء محرك الذاكرة مع بيانات افتراضية
 */
export function createMemoryEngine(futureSelf, options = {}) {
  return new MemoryEngine(futureSelf, options);
}

/**
 * تحليل ذاكرة السيناريو
 */
export function analyzeScenarioMemory(futureSelf) {
  const engine = new MemoryEngine(futureSelf);
  return engine.getMemoryStatistics();
}

/**
 * حساب قوة الذاكرة
 */
export function calculateMemoryStrength(memories) {
  if (!memories || memories.length === 0) return 0;
  
  const totalConfidence = memories.reduce((sum, m) => sum + (m.confidence || 0.5), 0);
  const averageConfidence = totalConfidence / memories.length;
  
  return Math.min(averageConfidence, 1);
}

/**
 * تصنيف نوع الذاكرة
 */
export function classifyMemoryType(content) {
  const patterns = {
    [this.memoryTypes.INHERITED]: ['أتذكر', 'كان', 'حدث', 'سنة'],
    [this.memoryTypes.EPISODIC]: ['تجربة', 'حدث', 'مرة', 'يوم'],
    [this.memoryTypes.SEMANTIC]: ['أعرف', 'فهم', 'معرفة', 'معلومة'],
    [this.memoryTypes.EMOTIONAL]: ['شعرت', 'خفت', 'فرحت', 'حزنت'],
    [this.memoryTypes.PROCEDURAL]: ['تعلمت', 'مارست', 'تدربت', 'اعتدت']
  };

  for (const [type, words] of Object.entries(patterns)) {
    if (words.some(word => content.includes(word))) {
      return type;
    }
  }
  
  return this.memoryTypes.SEMANTIC;
}

/**
 * الحصول على توصيات للذاكرة
 */
export function getMemoryRecommendations(memoryStats) {
  const recommendations = [];
  
  if (memoryStats.total === 0) {
    recommendations.push('بناء ذكريات جديدة من خلال التفاعل مع السيناريو');
    recommendations.push('إضافة معلومات شخصية لتغذية الذاكرة');
    return recommendations;
  }
  
  if (memoryStats.byType[this.memoryTypes.INHERITED] < 3) {
    recommendations.push('إضافة ذكريات موروثة من الحياة الواقعية');
  }
  
  if (memoryStats.byType[this.memoryTypes.EPISODIC] < 3) {
    recommendations.push('إنشاء تجارب محاكاة جديدة في السيناريو');
  }
  
  if (memoryStats.confidence.low > memoryStats.total * 0.3) {
    recommendations.push('زيادة ثقة الذكريات من خلال معلومات أكثر دقة');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('الذاكرة متوازنة، استمر في التطوير');
  }
  
  return recommendations;
}

// تصدير الوظائف المساعدة
export default MemoryEngine;