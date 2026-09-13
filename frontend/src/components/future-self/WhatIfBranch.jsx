// frontend/src/components/future-self/WhatIfBranch.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoClose, 
  IoGitBranchOutline, 
  IoArrowForward,
  IoArrowBack,
  IoCheckmarkCircle,
  IoWarningOutline,
  IoTimeOutline,
  IoPeopleOutline,
  IoBusinessOutline,
  IoGlobeOutline,
  IoHelpCircle,
  IoAddCircle,
  IoRemoveCircle,
  IoSparkles,
  IoInformationOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';

const WhatIfBranch = ({ 
  onClose, 
  onCreateBranch, 
  currentContext,
  existingBranches = [],
  className = ''
}) => {
  // حالات المكون
  const [step, setStep] = useState(0);
  const [question, setQuestion] = useState('');
  const [selectedType, setSelectedType] = useState('general');
  const [assumptions, setAssumptions] = useState([]);
  const [customAssumption, setCustomAssumption] = useState('');
  const [selectedConsequences, setSelectedConsequences] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedBranch, setGeneratedBranch] = useState(null);

  // أنواع الفروع
  const branchTypes = [
    { 
      id: 'career', 
      label: 'مهني', 
      icon: <IoBusinessOutline className="w-4 h-4" />,
      color: '#60a5fa',
      description: 'تغيير المسار المهني أو العمل',
      examples: ['ماذا لو غيرت وظيفتي؟', 'ماذا لو بدأت مشروعي الخاص؟']
    },
    { 
      id: 'location', 
      label: 'جغرافي', 
      icon: <IoGlobeOutline className="w-4 h-4" />,
      color: '#34d399',
      description: 'الانتقال أو السفر',
      examples: ['ماذا لو انتقلت إلى مدينة جديدة؟', 'ماذا لو سافرت حول العالم؟']
    },
    { 
      id: 'relationship', 
      label: 'علاقات', 
      icon: <IoPeopleOutline className="w-4 h-4" />,
      color: '#ec4899',
      description: 'تغيير في العلاقات',
      examples: ['ماذا لو دخلت في علاقة جديدة؟', 'ماذا لو غيرت دائرة أصدقائي؟']
    },
    { 
      id: 'lifestyle', 
      label: 'نمط حياة', 
      icon: <IoHelpCircle className="w-4 h-4" />,
      color: '#f59e0b',
      description: 'تغيير في نمط الحياة',
      examples: ['ماذا لو غيرت روتيني اليومي؟', 'ماذا لو ركزت على صحتي؟']
    },
    { 
      id: 'general', 
      label: 'عام', 
      icon: <IoGitBranchOutline className="w-4 h-4" />,
      color: '#a78bfa',
      description: 'تغيير عام',
      examples: ['ماذا لو اتخذت قراراً مختلفاً؟', 'ماذا لو غيرت مساري؟']
    }
  ];

  // افتراضات مقترحة حسب النوع
  const assumptionSuggestions = {
    career: [
      'تستعد للتغيير المهني',
      'تقبل المخاطر المحسوبة',
      'تستثمر في تطوير المهارات',
      'تبني شبكة علاقات مهنية جديدة',
      'تكون مستعداً لبداية جديدة'
    ],
    location: [
      'تستعد للانتقال',
      'تتقبل ثقافة جديدة',
      'تبني حياة اجتماعية جديدة',
      'تتعلم لغة أو مهارات جديدة',
      'تكون منفتحاً على التغيير'
    ],
    relationship: [
      'تفتح لعلاقات جديدة',
      'تعيد تقييم العلاقات الحالية',
      'تبني شبكة دعم جديدة',
      'تستثمر في العلاقات المهمة',
      'تكون صادقاً مع نفسك'
    ],
    lifestyle: [
      'تغير الأولويات اليومية',
      'تبني عادات صحية جديدة',
      'تخصص وقت للرفاهية',
      'تركز على التوازن الشخصي',
      'تكون ملتزماً بالتغيير'
    ],
    general: [
      'تتبنى هذا التغيير',
      'تتقبل العواقب',
      'تبقى منفتحاً على الاحتمالات',
      'تكون مستعداً للمفاجآت',
      'تثق في قدرتك على التكيف'
    ]
  };

  // عواقب مقترحة حسب النوع
  const consequenceSuggestions = {
    career: [
      'تغيير في الدخل المهني',
      'شبكة علاقات مهنية جديدة',
      'تحديات مهنية مختلفة',
      'فرص للنمو والتطور',
      'تغيير في التوازن بين العمل والحياة'
    ],
    location: [
      'تغيير في نمط الحياة',
      'علاقات وصداقات جديدة',
      'تحديات التكيف الثقافي',
      'فرص وخبرات جديدة',
      'تغيير في المنظور الشخصي'
    ],
    relationship: [
      'دعم اجتماعي مختلف',
      'تأثير عاطفي',
      'تغيير في الأولويات',
      'فرص للنمو الشخصي',
      'تغيير في الديناميكيات الاجتماعية'
    ],
    lifestyle: [
      'تحسن في الصحة والرفاهية',
      'تغيير في الروتين اليومي',
      'تأثير على الإنتاجية',
      'توازن أفضل بين الحياة والعمل',
      'تغيير في الطاقة والتحفيز'
    ],
    general: [
      'تغيير في المسار',
      'تحديات جديدة',
      'فرص غير متوقعة',
      'نمو شخصي',
      'تغيير في المنظور'
    ]
  };

  // إعادة تعيين عند تغيير النوع
  useEffect(() => {
    if (selectedType) {
      const defaultAssumptions = assumptionSuggestions[selectedType] || assumptionSuggestions.general;
      setAssumptions(defaultAssumptions.slice(0, 3));
      
      const defaultConsequences = consequenceSuggestions[selectedType] || consequenceSuggestions.general;
      setSelectedConsequences(defaultConsequences.slice(0, 2));
    }
  }, [selectedType]);

  // معالج إضافة افتراض مخصص
  const handleAddAssumption = () => {
    if (customAssumption.trim()) {
      setAssumptions(prev => [...prev, customAssumption.trim()]);
      setCustomAssumption('');
      toast.success('تم إضافة افتراض');
    }
  };

  // معالج حذف افتراض
  const handleRemoveAssumption = (index) => {
    setAssumptions(prev => prev.filter((_, i) => i !== index));
  };

  // معالج اختيار عاقبة
  const handleToggleConsequence = (consequence) => {
    setSelectedConsequences(prev => 
      prev.includes(consequence) 
        ? prev.filter(c => c !== consequence)
        : [...prev, consequence]
    );
  };

  // معالج إنشاء الفرع
  const handleCreateBranch = async () => {
    if (!question.trim()) {
      toast.error('الرجاء كتابة سؤال "ماذا لو"');
      return;
    }

    setIsGenerating(true);

    try {
      // محاكاة إنشاء الفرع
      await new Promise(resolve => setTimeout(resolve, 1500));

      const branch = {
        id: `branch-${Date.now()}`,
        question: question,
        type: selectedType,
        assumptions: assumptions,
        consequences: selectedConsequences,
        createdAt: new Date().toISOString(),
        status: 'active'
      };

      setGeneratedBranch(branch);
      setStep(2);

      if (onCreateBranch) {
        onCreateBranch(question, branch);
      }

      toast.success('تم إنشاء فرع جديد!');

    } catch (error) {
      console.error('Error creating branch:', error);
      toast.error('حدث خطأ في إنشاء الفرع');
    } finally {
      setIsGenerating(false);
    }
  };

  // معالج إعادة التعيين
  const handleReset = () => {
    setStep(0);
    setQuestion('');
    setSelectedType('general');
    setGeneratedBranch(null);
  };

  // معالج الإغلاق
  const handleClose = () => {
    if (onClose) onClose();
  };

  // التحقق من وجود فروع مكررة
  const isDuplicateBranch = (question) => {
    return existingBranches.some(branch => 
      branch.question?.includes(question) || 
      question.includes(branch.question)
    );
  };

  return (
    <motion.div
      className={`fixed inset-0 bg-[#070709]/95 backdrop-blur-sm flex items-center justify-center z-50 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={handleClose}
    >
      <motion.div
        className="bg-[#0a0a0e] border border-slate-800/50 rounded-xl shadow-2xl 
                   max-w-2xl w-full max-h-[90vh] overflow-hidden mx-4"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <IoGitBranchOutline className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-sm font-light text-white">ماذا لو؟</h3>
              <p className="text-[9px] text-slate-500">استكشف مساراً بديلاً</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-full hover:bg-slate-800/50 transition"
          >
            <IoClose className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <AnimatePresence mode="wait">
            {/* الخطوة 1: كتابة السؤال */}
            {step === 0 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <div className="text-[10px] text-slate-500 mb-2">اسأل "ماذا لو"</div>
                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="ماذا لو ...؟"
                    className="w-full h-24 bg-slate-900/30 border border-slate-800/50 rounded-lg p-4 
                               text-slate-200 placeholder-slate-500 text-sm resize-none
                               focus:outline-none focus:border-purple-500/30 transition"
                    dir="rtl"
                  />
                  {question && isDuplicateBranch(question) && (
                    <div className="mt-2 text-[8px] text-amber-400/60 flex items-center gap-1">
                      <IoWarningOutline className="w-3 h-3" />
                      يوجد فرع مشابه بالفعل
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-[10px] text-slate-500 mb-3">اختر نوع الفرع</div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {branchTypes.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        className={`
                          p-3 rounded-lg border transition-all duration-300 text-right
                          ${selectedType === type.id
                            ? 'border-purple-500/50 bg-purple-500/10'
                            : 'border-slate-800/30 bg-slate-900/20 hover:border-slate-700/50'
                          }
                        `}
                      >
                        <div className="flex items-center gap-2">
                          <span style={{ color: type.color }}>{type.icon}</span>
                          <span className="text-xs text-slate-300">{type.label}</span>
                        </div>
                        <div className="text-[8px] text-slate-500 mt-1">
                          {type.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* أمثلة */}
                <div>
                  <div className="text-[10px] text-slate-500 mb-2">أمثلة</div>
                  <div className="flex flex-wrap gap-2">
                    {branchTypes.find(t => t.id === selectedType)?.examples.map((example, index) => (
                      <button
                        key={index}
                        onClick={() => setQuestion(example)}
                        className="text-[8px] px-3 py-1.5 rounded-full bg-slate-800/30 
                                   border border-slate-700/30 text-slate-400 
                                   hover:bg-slate-700/30 hover:text-slate-200 transition"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                {/* زر التالي */}
                <div className="flex justify-end pt-4 border-t border-slate-800/30">
                  <button
                    onClick={() => setStep(1)}
                    disabled={!question.trim()}
                    className={`
                      px-6 py-2 rounded-full text-xs transition flex items-center gap-2
                      ${question.trim()
                        ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 border border-purple-500/20'
                        : 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
                      }
                    `}
                  >
                    الافتراضات والعواقب
                    <IoArrowForward className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* الخطوة 2: الافتراضات والعواقب */}
            {step === 1 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* الافتراضات */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-[10px] text-slate-500">الافتراضات</div>
                    <span className="text-[8px] text-slate-500">{assumptions.length}</span>
                  </div>
                  <div className="space-y-2">
                    {assumptions.map((assumption, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/30 border border-slate-800/30">
                        <span className="text-[9px] text-slate-300 flex-1">{assumption}</span>
                        <button
                          onClick={() => handleRemoveAssumption(index)}
                          className="text-slate-500 hover:text-red-400 transition"
                        >
                          <IoRemoveCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={customAssumption}
                      onChange={(e) => setCustomAssumption(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddAssumption();
                      }}
                      placeholder="أضف افتراضاً مخصصاً..."
                      className="flex-1 bg-slate-900/30 border border-slate-800/50 rounded-lg p-2 
                                 text-slate-200 placeholder-slate-500 text-xs
                                 focus:outline-none focus:border-purple-500/30 transition"
                      dir="rtl"
                    />
                    <button
                      onClick={handleAddAssumption}
                      disabled={!customAssumption.trim()}
                      className={`
                        px-3 py-2 rounded-lg text-xs transition
                        ${customAssumption.trim()
                          ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
                          : 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
                        }
                      `}
                    >
                      <IoAddCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* العواقب */}
                <div>
                  <div className="text-[10px] text-slate-500 mb-2">العواقب المحتملة</div>
                  <div className="space-y-1.5">
                    {(consequenceSuggestions[selectedType] || consequenceSuggestions.general).map((consequence) => (
                      <button
                        key={consequence}
                        onClick={() => handleToggleConsequence(consequence)}
                        className={`
                          w-full flex items-center gap-2 p-2 rounded-lg border transition-all duration-300 text-right
                          ${selectedConsequences.includes(consequence)
                            ? 'border-purple-500/30 bg-purple-500/10'
                            : 'border-slate-800/30 bg-slate-900/20 hover:border-slate-700/50'
                          }
                        `}
                      >
                        <div className={`
                          w-4 h-4 rounded border flex items-center justify-center transition
                          ${selectedConsequences.includes(consequence)
                            ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                            : 'border-slate-600'
                          }
                        `}>
                          {selectedConsequences.includes(consequence) && (
                            <IoCheckmarkCircle className="w-3 h-3" />
                          )}
                        </div>
                        <span className="text-[9px] text-slate-300">{consequence}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* أزرار التنقل */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-800/30">
                  <button
                    onClick={() => setStep(0)}
                    className="text-[9px] text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
                  >
                    <IoArrowBack className="w-3 h-3" />
                    رجوع
                  </button>
                  <button
                    onClick={handleCreateBranch}
                    disabled={assumptions.length === 0}
                    className={`
                      px-6 py-2 rounded-full text-xs transition flex items-center gap-2
                      ${assumptions.length > 0
                        ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 border border-purple-500/20'
                        : 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
                      }
                    `}
                  >
                    <IoSparkles className="w-3 h-3" />
                    إنشاء الفرع
                  </button>
                </div>
              </motion.div>
            )}

            {/* الخطوة 3: النتيجة */}
            {step === 2 && generatedBranch && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 text-center"
              >
                <div className="flex justify-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', duration: 0.5 }}
                  >
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                      <IoCheckmarkCircle className="w-8 h-8 text-emerald-400" />
                    </div>
                  </motion.div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-lg font-light text-white">تم إنشاء الفرع!</h4>
                  <p className="text-sm text-slate-400">
                    {generatedBranch.question}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-right">
                  <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                    <div className="text-[8px] text-slate-500 mb-1">النوع</div>
                    <div className="text-xs text-slate-300">
                      {branchTypes.find(t => t.id === generatedBranch.type)?.label || 'عام'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                    <div className="text-[8px] text-slate-500 mb-1">الافتراضات</div>
                    <div className="text-xs text-slate-300">{generatedBranch.assumptions.length}</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                  <div className="text-[8px] text-slate-500 mb-2">العواقب</div>
                  <div className="flex flex-wrap gap-1">
                    {generatedBranch.consequences.map((c, i) => (
                      <span key={i} className="text-[8px] px-2 py-1 rounded-full bg-slate-800/50 text-slate-400">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3 pt-4 border-t border-slate-800/30">
                  <button
                    onClick={handleReset}
                    className="text-[9px] text-slate-500 hover:text-slate-300 transition"
                  >
                    إنشاء فرع آخر
                  </button>
                  <button
                    onClick={handleClose}
                    className="px-6 py-2 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition border border-purple-500/20 text-xs"
                  >
                    استكشاف الفرع
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer - يظهر فقط في الخطوتين 0 و 1 */}
        {step < 2 && (
          <div className="px-6 py-3 border-t border-slate-800/50 bg-slate-900/20">
            <div className="flex items-center justify-between text-[8px] text-slate-500">
              <div>
                {step === 0 ? 'اكتب سؤالك' : 'حدد الافتراضات والعواقب'}
              </div>
              <div className="flex items-center gap-2">
                <span>{step + 1}/2</span>
                <div className="w-12 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500/50 rounded-full transition-all duration-500"
                    style={{ width: `${(step + 1) * 50}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default WhatIfBranch;