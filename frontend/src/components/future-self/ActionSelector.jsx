// frontend/src/components/future-self/ActionSelector.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoClose, 
  IoCheckmarkCircle, 
  IoAddCircle,
  IoRemoveCircle,
  IoArrowForward,
  IoArrowBack,
  IoBookmarkOutline,
  IoBookmark,
  IoSparkles,
  IoTimeOutline,
  IoWarningOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';

const ActionSelector = ({ 
  onComplete, 
  onSkip, 
  suggestions = [],
  sessionData = null,
  className = ''
}) => {
  // حالات الإجراءات
  const [actions, setActions] = useState({
    start: suggestions[0] || '',
    stop: suggestions[1] || '',
    protect: suggestions[2] || ''
  });
  
  const [selectedAction, setSelectedAction] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [customAction, setCustomAction] = useState('');
  const [customActions, setCustomActions] = useState([]);
  const [savedActions, setSavedActions] = useState([]);
  
  // حالات الواجهة
  const [step, setStep] = useState(0); // 0: الرئيسي, 1: التفاصيل, 2: التخصيص
  const [isSaving, setIsSaving] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  // فئات الإجراءات
  const actionCategories = [
    { 
      id: 'start', 
      label: 'ابدأ', 
      icon: <IoAddCircle className="w-5 h-5" />,
      color: 'emerald',
      description: 'شيء جديد تريد البدء به',
      placeholder: 'مثال: قراءة كتاب جديد...'
    },
    { 
      id: 'stop', 
      label: 'توقف', 
      icon: <IoRemoveCircle className="w-5 h-5" />,
      color: 'red',
      description: 'شيء تريد التوقف عنه',
      placeholder: 'مثال: تأجيل القرارات المهمة...'
    },
    { 
      id: 'protect', 
      label: 'احمِ', 
      icon: <IoBookmarkOutline className="w-5 h-5" />,
      color: 'blue',
      description: 'شيء تريد حمايته والحفاظ عليه',
      placeholder: 'مثال: وقت العائلة...'
    }
  ];

  // اقتراحات إضافية مبنية على السيناريو
  const scenarioBasedSuggestions = {
    'builder-2040': [
      'بناء خطة مهنية واضحة',
      'تطوير شبكة علاقات مهنية',
      'الاستثمار في المهارات المستقبلية'
    ],
    'explorer-2040': [
      'التخطيط لرحلة استكشافية',
      'تعلم لغة جديدة',
      'تجربة ثقافات مختلفة'
    ],
    'stable-2040': [
      'تحديد أهداف مالية واضحة',
      'بناء روتين يومي صحي',
      'تطوير العلاقات العائلية'
    ]
  };

  // الحصول على اقتراحات للسيناريو الحالي
  const getScenarioSuggestions = () => {
    const scenarioId = sessionData?.scenarioId || 'builder-2040';
    return scenarioBasedSuggestions[scenarioId] || scenarioBasedSuggestions['builder-2040'];
  };

  // دمج الاقتراحات
  const allSuggestions = [...getScenarioSuggestions(), ...suggestions];

  // اختيار إجراء عشوائي
  const getRandomAction = () => {
    const categories = ['start', 'stop', 'protect'];
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const randomSuggestion = allSuggestions[Math.floor(Math.random() * allSuggestions.length)];
    return { category: randomCategory, action: randomSuggestion };
  };

  // التعامل مع تغيير الإجراء
  const handleActionChange = (category, value) => {
    setActions(prev => ({
      ...prev,
      [category]: value
    }));
  };

  // التعامل مع حفظ الإجراءات
  const handleSaveActions = async () => {
    setIsSaving(true);
    
    try {
      // تجميع الإجراءات
      const allActions = [
        ...Object.values(actions).filter(a => a.trim()),
        ...customActions.filter(a => a.trim())
      ];
      
      if (allActions.length === 0) {
        toast.error('يرجى إضافة إجراء واحد على الأقل');
        setIsSaving(false);
        return;
      }
      
      // محاكاة تأخير الحفظ
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSavedActions(allActions);
      setIsComplete(true);
      setIsSaving(false);
      
      toast.success(`تم حفظ ${allActions.length} إجراءات`);
      
      // إكمال بعد عرض النجاح
      setTimeout(() => {
        onComplete(allActions);
      }, 2000);
      
    } catch (error) {
      console.error('Error saving actions:', error);
      toast.error('حدث خطأ في حفظ الإجراءات');
      setIsSaving(false);
    }
  };

  // إضافة إجراء مخصص
  const handleAddCustomAction = () => {
    if (customAction.trim()) {
      setCustomActions(prev => [...prev, customAction.trim()]);
      setCustomAction('');
      toast.success('تم إضافة إجراء مخصص');
    }
  };

  // حذف إجراء مخصص
  const handleRemoveCustomAction = (index) => {
    setCustomActions(prev => prev.filter((_, i) => i !== index));
  };

  // اختيار إجراء عشوائي
  const handleRandomAction = () => {
    const random = getRandomAction();
    const category = random.category;
    const action = random.action;
    
    handleActionChange(category, action);
    toast.info(`تم اقتراح: ${action}`);
  };

  // تغيير الخطوة
  const handleNextStep = () => {
    if (step < 2) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  // عرض حالة التحميل
  if (isSaving) {
    return (
      <motion.div
        className="fixed inset-0 bg-[#070709] flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">جاري حفظ الإجراءات...</p>
          <p className="text-[10px] text-slate-600">هذا قد يستغرق لحظة</p>
        </div>
      </motion.div>
    );
  }

  // عرض حالة الإكمال
  if (isComplete) {
    return (
      <motion.div
        className="fixed inset-0 bg-[#070709] flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="text-center space-y-6 max-w-md px-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
          >
            <IoCheckmarkCircle className="w-16 h-16 text-emerald-400/60 mx-auto" />
          </motion.div>
          <div className="space-y-2">
            <h3 className="text-xl font-light text-white">تم حفظ الإجراءات!</h3>
            <p className="text-sm text-slate-400">
              {savedActions.length} إجراءات جاهزة للبدء
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {savedActions.map((action, index) => (
              <span
                key={index}
                className="text-[9px] px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400"
              >
                {action}
              </span>
            ))}
          </div>
          <div className="text-[9px] text-slate-500 animate-pulse">
            جاري التوجيه...
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`fixed inset-0 bg-[#070709] flex items-center justify-center z-50 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto px-6 py-8">
        {/* Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="flex items-center justify-center gap-2">
            <IoSparkles className="w-5 h-5 text-purple-400/60" />
            <h2 className="text-xl font-light text-white tracking-widest">ثلاثة إجراءات</h2>
            <IoSparkles className="w-5 h-5 text-purple-400/60" />
          </div>
          <p className="text-sm text-slate-400 font-light leading-relaxed">
            ماذا ستأخذ معك من هذه المحاكاة إلى واقعك؟
          </p>
          <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
            <span className={`w-2 h-2 rounded-full ${step === 0 ? 'bg-purple-400' : 'bg-slate-600'}`} />
            <span className={`w-2 h-2 rounded-full ${step === 1 ? 'bg-purple-400' : 'bg-slate-600'}`} />
            <span className={`w-2 h-2 rounded-full ${step === 2 ? 'bg-purple-400' : 'bg-slate-600'}`} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* الخطوة 1: الإجراءات الرئيسية */}
          {step === 0 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {actionCategories.map((category) => (
                  <motion.div
                    key={category.id}
                    className="space-y-3"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`
                        text-${category.color}-400/60
                        ${category.id === 'start' ? 'text-emerald-400/60' : ''}
                        ${category.id === 'stop' ? 'text-red-400/60' : ''}
                        ${category.id === 'protect' ? 'text-blue-400/60' : ''}
                      `}>
                        {category.icon}
                      </span>
                      <span className="text-xs text-slate-400">{category.label}</span>
                    </div>
                    <textarea
                      value={actions[category.id] || ''}
                      onChange={(e) => handleActionChange(category.id, e.target.value)}
                      placeholder={category.placeholder}
                      className={`
                        w-full h-20 bg-slate-900/30 border rounded-lg p-3 
                        text-slate-200 placeholder-slate-500 text-sm 
                        focus:outline-none focus:border-purple-500/30 transition 
                        resize-none
                        ${actions[category.id] ? 'border-purple-500/20' : 'border-slate-800/50'}
                      `}
                      dir="rtl"
                    />
                    <div className="text-[8px] text-slate-500">
                      {actions[category.id] ? '✓ تم الإضافة' : 'أضف إجراء...'}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* اقتراحات */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">اقتراحات من المحاكاة</span>
                  <button
                    onClick={handleRandomAction}
                    className="text-[9px] text-purple-400/60 hover:text-purple-400 transition flex items-center gap-1"
                  >
                    <IoSparkles className="w-3 h-3" />
                    اقتراح عشوائي
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {allSuggestions.slice(0, 6).map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        const category = ['start', 'stop', 'protect'][index % 3];
                        handleActionChange(category, suggestion);
                      }}
                      className="text-[8px] px-3 py-1.5 rounded-full bg-slate-800/30 border border-slate-700/30 text-slate-400 hover:bg-slate-700/30 hover:text-slate-200 transition"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              {/* أزرار التنقل */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800/30">
                <button
                  onClick={onSkip}
                  className="text-[9px] text-slate-500 hover:text-slate-300 transition"
                >
                  تخطي
                </button>
                <button
                  onClick={handleNextStep}
                  className="px-6 py-2 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition border border-purple-500/20 text-xs flex items-center gap-2"
                >
                  إجراءات مخصصة
                  <IoArrowForward className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          )}

          {/* الخطوة 2: إجراءات مخصصة */}
          {step === 1 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="text-[10px] text-slate-500">إضافة إجراء مخصص</div>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={customAction}
                    onChange={(e) => setCustomAction(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCustomAction();
                    }}
                    placeholder="اكتب إجراء مخصص..."
                    className="flex-1 bg-slate-900/30 border border-slate-800/50 rounded-lg p-3 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500/30 transition"
                    dir="rtl"
                  />
                  <button
                    onClick={handleAddCustomAction}
                    disabled={!customAction.trim()}
                    className={`
                      px-4 py-2 rounded-lg text-xs transition
                      ${customAction.trim()
                        ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 border border-purple-500/20'
                        : 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
                      }
                    `}
                  >
                    إضافة
                  </button>
                </div>
              </div>

              {/* الإجراءات المخصصة */}
              {customActions.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] text-slate-500">الإجراءات المخصصة</div>
                  <div className="space-y-2">
                    {customActions.map((action, index) => (
                      <motion.div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-900/30 border border-slate-800/30"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <span className="text-sm text-slate-300">{action}</span>
                        <button
                          onClick={() => handleRemoveCustomAction(index)}
                          className="text-slate-500 hover:text-red-400 transition"
                        >
                          <IoRemoveCircle className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* الإجراءات الحالية */}
              <div className="space-y-2">
                <div className="text-[10px] text-slate-500">الإجراءات الحالية</div>
                <div className="space-y-1">
                  {Object.entries(actions).map(([key, value]) => {
                    if (!value) return null;
                    const category = actionCategories.find(c => c.id === key);
                    return (
                      <div key={key} className="flex items-center gap-3 text-xs text-slate-400">
                        <span className={`
                          ${key === 'start' ? 'text-emerald-400/60' : ''}
                          ${key === 'stop' ? 'text-red-400/60' : ''}
                          ${key === 'protect' ? 'text-blue-400/60' : ''}
                        `}>
                          {category?.icon}
                        </span>
                        <span>{value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* أزرار التنقل */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800/30">
                <button
                  onClick={handlePrevStep}
                  className="text-[9px] text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
                >
                  <IoArrowBack className="w-3 h-3" />
                  رجوع
                </button>
                <button
                  onClick={handleNextStep}
                  className="px-6 py-2 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition border border-purple-500/20 text-xs flex items-center gap-2"
                >
                  مراجعة وحفظ
                  <IoArrowForward className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          )}

          {/* الخطوة 3: مراجعة وحفظ */}
          {step === 2 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="text-[10px] text-slate-500">مراجعة الإجراءات</div>
                
                {/* الإجراءات الرئيسية */}
                <div className="space-y-3">
                  {actionCategories.map((category) => {
                    const value = actions[category.id];
                    if (!value) return null;
                    return (
                      <div key={category.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                        <span className={`
                          ${category.id === 'start' ? 'text-emerald-400/60' : ''}
                          ${category.id === 'stop' ? 'text-red-400/60' : ''}
                          ${category.id === 'protect' ? 'text-blue-400/60' : ''}
                        `}>
                          {category.icon}
                        </span>
                        <div className="flex-1">
                          <div className="text-[8px] text-slate-500">{category.label}</div>
                          <div className="text-sm text-slate-200">{value}</div>
                        </div>
                        <button
                          onClick={() => {
                            handleActionChange(category.id, '');
                            setStep(0);
                          }}
                          className="text-[8px] text-slate-500 hover:text-slate-300 transition"
                        >
                          تعديل
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* الإجراءات المخصصة */}
                {customActions.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[10px] text-slate-500">إجراءات مخصصة</div>
                    {customActions.map((action, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                        <IoSparkles className="w-4 h-4 text-purple-400/40" />
                        <span className="text-sm text-slate-300">{action}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* إجمالي الإجراءات */}
                <div className="p-4 rounded-lg bg-slate-900/20 border border-slate-800/30">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">إجمالي الإجراءات</span>
                    <span className="text-lg font-light text-white">
                      {Object.values(actions).filter(a => a).length + customActions.length}
                    </span>
                  </div>
                  <div className="text-[8px] text-slate-500 mt-1">
                    {Object.values(actions).filter(a => a).length} رئيسية + {customActions.length} مخصصة
                  </div>
                </div>
              </div>

              {/* أزرار التنقل */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800/30">
                <button
                  onClick={handlePrevStep}
                  className="text-[9px] text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
                >
                  <IoArrowBack className="w-3 h-3" />
                  رجوع
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={onSkip}
                    className="text-[9px] text-slate-500 hover:text-slate-300 transition"
                  >
                    تخطي
                  </button>
                  <button
                    onClick={handleSaveActions}
                    disabled={Object.values(actions).filter(a => a).length === 0 && customActions.length === 0}
                    className={`
                      px-6 py-2 rounded-full text-xs transition flex items-center gap-2
                      ${Object.values(actions).filter(a => a).length > 0 || customActions.length > 0
                        ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 border border-purple-500/20'
                        : 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
                      }
                    `}
                  >
                    <IoCheckmarkCircle className="w-3 h-3" />
                    حفظ الإجراءات
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <div className="mt-8 text-center">
          <div className="text-[8px] text-slate-600">
            هذه الإجراءات مستوحاة من تجربة المحاكاة · يمكنك تعديلها في أي وقت
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ActionSelector;