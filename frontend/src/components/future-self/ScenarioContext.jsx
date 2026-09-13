// frontend/src/components/future-self/ScenarioContext.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoClose, 
  IoInformationOutline, 
  IoWarningOutline,
  IoCheckmarkCircle,
  IoTimeOutline,
  IoGitBranchOutline,
  IoFingerPrintOutline
} from 'react-icons/io5';


const ScenarioContext = ({ 
  futureSelf, 
  contradictions, 
  uncertainties, 
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showFingerprint, setShowFingerprint] = useState(false);

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: '📋' },
    { id: 'assumptions', label: 'الافتراضات', icon: '📝' },
    { id: 'contradictions', label: 'التناقضات', icon: '⚠️' },
    { id: 'uncertainties', label: 'عدم اليقين', icon: '❓' },
    { id: 'memory', label: 'الذاكرة', icon: '🧠' }
  ];

  // تنسيق التاريخ
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-AR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // الحصول على لون التناقض
  const getContradictionColor = (severity) => {
    switch(severity) {
      case 'high': return 'text-red-400 border-red-500/30 bg-red-500/10';
      case 'medium': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'low': return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
      default: return 'text-slate-400 border-slate-500/30 bg-slate-500/10';
    }
  };

  // الحصول على مستوى عدم اليقين
  const getUncertaintyLevel = (level) => {
    switch(level) {
      case 'high': return { label: 'مرتفع', color: 'text-red-400' };
      case 'medium': return { label: 'متوسط', color: 'text-amber-400' };
      case 'low': return { label: 'منخفض', color: 'text-emerald-400' };
      default: return { label: 'غير معروف', color: 'text-slate-400' };
    }
  };

  if (!futureSelf) return null;

  return (
    <motion.div
      className="fixed inset-y-0 left-0 w-[480px] max-w-[90vw] bg-[#0a0a0e] border-r border-slate-800/50 shadow-2xl overflow-hidden z-30"
      initial={{ x: '-100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '-100%', opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50 bg-slate-900/20">
        <div>
          <h3 className="text-sm font-light text-white tracking-wide">
            📖 سياق السيناريو
          </h3>
          <p className="text-[9px] text-slate-500">
            {futureSelf.name} · {futureSelf.targetYear}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFingerprint(!showFingerprint)}
            className="text-[9px] px-2 py-1 rounded bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 transition border border-purple-500/20"
          >
            <IoFingerPrintOutline className="inline w-3 h-3 ml-1" />
            البصمة
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-800/50 transition"
          >
            <IoClose className="w-5 h-5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/50 px-6 overflow-x-auto bg-slate-900/10">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-4 py-2 text-[10px] transition-all duration-300 whitespace-nowrap flex items-center gap-1.5
              ${activeTab === tab.id
                ? 'text-white border-b-2 border-purple-500'
                : 'text-slate-500 hover:text-slate-300'
              }
            `}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto h-[calc(100%-120px)]">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* المعلومات الأساسية */}
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                  <span className="text-[10px] text-slate-500">الاسم</span>
                  <span className="text-sm text-white font-light">{futureSelf.name}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                  <span className="text-[10px] text-slate-500">السنة</span>
                  <span className="text-sm text-white font-light">{futureSelf.targetYear}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                  <span className="text-[10px] text-slate-500">العمر</span>
                  <span className="text-sm text-white font-light">{futureSelf.currentAge} سنة</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
                  <span className="text-[10px] text-slate-500">إصدار النموذج</span>
                  <span className="text-sm text-purple-400 font-light">{futureSelf.simulationContext?.sourceVersion || 'v1.1'}</span>
                </div>
              </div>

              {/* القيم السائدة */}
              <div>
                <div className="text-[10px] text-slate-500 mb-2">القيم السائدة</div>
                <div className="flex flex-wrap gap-2">
                  {futureSelf.dominantValues?.map((value, idx) => (
                    <span
                      key={idx}
                      className="text-[9px] px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400"
                    >
                      {value}
                    </span>
                  ))}
                </div>
              </div>

              {/* المعتقدات */}
              <div>
                <div className="text-[10px] text-slate-500 mb-2">المعتقدات</div>
                <div className="space-y-2">
                  {futureSelf.beliefs?.map((belief, idx) => (
                    <div key={idx} className="text-[11px] text-slate-300 p-2 rounded bg-slate-900/20 border border-slate-800/30">
                      "{belief}"
                    </div>
                  ))}
                </div>
              </div>

              {/* نظرة العالم */}
              {futureSelf.worldview && (
                <div>
                  <div className="text-[10px] text-slate-500 mb-2">نظرة العالم</div>
                  <div className="text-sm text-slate-300 font-light p-3 rounded-lg bg-slate-900/20 border border-slate-800/30 leading-relaxed">
                    {futureSelf.worldview}
                  </div>
                </div>
              )}

              {/* الأسئلة العالقة */}
              {futureSelf.unresolvedQuestions?.length > 0 && (
                <div>
                  <div className="text-[10px] text-slate-500 mb-2">أسئلة عالقة</div>
                  <div className="space-y-2">
                    {futureSelf.unresolvedQuestions.map((question, idx) => (
                      <div key={idx} className="text-[11px] text-slate-400 p-2 rounded bg-amber-500/5 border border-amber-500/10">
                        ❓ {question}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'assumptions' && (
            <motion.div
              key="assumptions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="text-[10px] text-slate-500 mb-2">افتراضات السيناريو</div>
              {futureSelf.simulationContext?.activeAssumptions?.map((assumption, idx) => (
                <motion.div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/30 flex items-start gap-3"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <div className="mt-1 text-emerald-400/50">◆</div>
                  <div className="flex-1">
                    <p className="text-xs text-slate-300">{assumption}</p>
                    <div className="text-[8px] text-slate-500 mt-1">افتراض نشط</div>
                  </div>
                  <button className="text-[8px] text-slate-500 hover:text-slate-300 transition">
                    تعديل
                  </button>
                </motion.div>
              ))}

              <div className="mt-4 p-3 rounded-lg bg-slate-900/20 border border-slate-800/30 border-dashed">
                <button className="text-[9px] text-slate-400 hover:text-slate-300 transition">
                  + إضافة افتراض جديد
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'contradictions' && (
            <motion.div
              key="contradictions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="text-[10px] text-slate-500">التناقضات المكتشفة</div>
                <span className="text-[8px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                  {contradictions?.length || 0} تناقض
                </span>
              </div>

              {contradictions?.length > 0 ? (
                contradictions.map((contradiction, idx) => (
                  <motion.div
                    key={idx}
                    className={`p-4 rounded-lg border ${getContradictionColor(contradiction.severity || 'medium')}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <div className="flex items-start gap-3">
                      <IoWarningOutline className="w-4 h-4 mt-0.5 text-amber-400" />
                      <div className="flex-1">
                        <div className="text-xs text-slate-300 leading-relaxed">
                          {contradiction.description}
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <span className={`text-[8px] px-2 py-0.5 rounded-full ${
                            contradiction.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                            contradiction.severity === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {contradiction.severity === 'high' ? 'عالي' :
                             contradiction.severity === 'medium' ? 'متوسط' : 'منخفض'}
                          </span>
                          <span className="text-[8px] text-slate-500">
                            المصدر: {contradiction.source || 'محاكاة'}
                          </span>
                        </div>
                        {contradiction.dimensions && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {contradiction.dimensions.map((dim, i) => (
                              <span key={i} className="text-[8px] px-2 py-0.5 rounded bg-slate-800/50 text-slate-400">
                                {dim.name || dim}
                              </span>
                            ))}
                          </div>
                        )}
                        <button className="mt-2 text-[8px] text-purple-400 hover:text-purple-300 transition">
                          استكشاف هذا التناقض
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <IoCheckmarkCircle className="w-12 h-12 text-emerald-400/20 mx-auto mb-3" />
                  <div className="text-sm text-slate-400 font-light">لا توجد تناقضات مكتشفة</div>
                  <div className="text-[9px] text-slate-500 mt-1">السيناريو متسق حالياً</div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'uncertainties' && (
            <motion.div
              key="uncertainties"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="text-[10px] text-slate-500">حالات عدم اليقين</div>
                <span className="text-[8px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                  {uncertainties?.length || 0} حالة
                </span>
              </div>

              {uncertainties?.length > 0 ? (
                uncertainties.map((uncertainty, idx) => {
                  const level = getUncertaintyLevel(uncertainty.level || 'medium');
                  return (
                    <motion.div
                      key={idx}
                      className="p-4 rounded-lg bg-slate-900/30 border border-slate-800/30"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1 text-2xl">❓</div>
                        <div className="flex-1">
                          <div className="text-xs text-slate-300 font-light">
                            {uncertainty.description}
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <span className={`text-[8px] ${level.color}`}>
                              ● {level.label}
                            </span>
                            {uncertainty.source && (
                              <span className="text-[8px] text-slate-500">
                                المصدر: {uncertainty.source}
                              </span>
                            )}
                          </div>
                          {uncertainty.impact && (
                            <div className="text-[8px] text-slate-500 mt-1">
                              التأثير المحتمل: {uncertainty.impact}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <div className="text-sm text-slate-400 font-light">لا توجد حالات عدم يقين</div>
                  <div className="text-[9px] text-slate-500 mt-1">السيناريو يبدو واضحاً نسبياً</div>
                </div>
              )}

              {/* مجهولات السيناريو */}
              {futureSelf.uncertainty?.length > 0 && (
                <div className="mt-6 p-4 rounded-lg bg-amber-500/5 border border-amber-500/10">
                  <div className="text-[10px] text-amber-400/60 mb-3">مجهولات السيناريو</div>
                  <div className="space-y-2">
                    {futureSelf.uncertainty.map((item, idx) => (
                      <div key={idx} className="text-[11px] text-slate-400 flex items-center gap-2">
                        <span className="text-amber-400/30">•</span>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'memory' && (
            <motion.div
              key="memory"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="text-[10px] text-slate-500 mb-2">مصادر الذاكرة</div>
              
              {/* الذكريات الموروثة */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400" />
                  <span className="text-[9px] text-blue-400">الذاكرة الحقيقية</span>
                  <span className="text-[8px] text-slate-500">(موروثة من المستخدم)</span>
                </div>
                {futureSelf.memory?.inheritedMemories?.length > 0 ? (
                  <div className="space-y-1 pr-4 border-r-2 border-blue-400/20">
                    {futureSelf.memory.inheritedMemories.map((memory, idx) => (
                      <div key={idx} className="text-[9px] text-slate-400 p-2 bg-slate-900/20 rounded border border-slate-800/20">
                        {memory}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[8px] text-slate-500 italic">لا توجد ذكريات موروثة</div>
                )}
              </div>

              {/* الذكريات المحاكاة */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-[9px] text-emerald-400">ذاكرة المحاكاة</span>
                  <span className="text-[8px] text-slate-500">(تم إنشاؤها في السيناريو)</span>
                </div>
                {futureSelf.memory?.simulatedMemories?.length > 0 ? (
                  <div className="space-y-1 pr-4 border-r-2 border-emerald-400/20">
                    {futureSelf.memory.simulatedMemories.map((memory, idx) => (
                      <div key={idx} className="text-[9px] text-slate-400 p-2 bg-slate-900/20 rounded border border-slate-800/20">
                        {memory}
                        <span className="text-[7px] text-emerald-400/40 mr-2">● محاكاة</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[8px] text-slate-500 italic">لا توجد ذكريات محاكاة</div>
                )}
              </div>

              {/* ذكريات المحادثة */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-purple-400" />
                  <span className="text-[9px] text-purple-400">ذاكرة المحادثة</span>
                  <span className="text-[8px] text-slate-500">(تمت مناقشتها في الجلسة)</span>
                </div>
                {futureSelf.memory?.conversationMemories?.length > 0 ? (
                  <div className="space-y-1 pr-4 border-r-2 border-purple-400/20">
                    {futureSelf.memory.conversationMemories.map((memory, idx) => (
                      <div key={idx} className="text-[9px] text-slate-400 p-2 bg-slate-900/20 rounded border border-slate-800/20">
                        {memory}
                        <span className="text-[7px] text-purple-400/40 mr-2">● محادثة</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[8px] text-slate-500 italic">لا توجد ذكريات محادثة</div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 px-6 py-3 border-t border-slate-800/50 bg-slate-900/20 backdrop-blur-sm">
        <div className="flex items-center justify-between text-[8px] text-slate-500">
          <div>
            {futureSelf.simulationContext?.scenarioId && (
              <span>المعرف: {futureSelf.simulationContext.scenarioId}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span>تم إنشاؤه: {formatDate(futureSelf.createdAt || new Date())}</span>
            <button className="text-purple-400/60 hover:text-purple-400 transition">
              تصدير السياق
            </button>
          </div>
        </div>
      </div>

      {/* Fingerprint Modal */}
      <AnimatePresence>
        {showFingerprint && futureSelf.simulationContext?.scenarioId && (
          <motion.div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFingerprint(false)}
          >
            <motion.div
              className="bg-[#0a0a0e] rounded-xl border border-slate-800/50 p-6 max-w-md w-full mx-4"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-light text-white">بصمة السيناريو</h4>
                <button
                  onClick={() => setShowFingerprint(false)}
                  className="p-1 rounded-full hover:bg-slate-800/50 transition"
                >
                  <IoClose className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              
              <div className="space-y-3">
                {futureSelf.dominantValues?.map((value, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300">{value}</span>
                      <span className="text-[9px] text-slate-400">
                        {Math.floor(70 + Math.random() * 30)}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500"
                        style={{ 
                          width: `${70 + Math.random() * 30}%`,
                          background: `hsl(${250 + Math.random() * 40}, 70%, 60%)`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 text-[8px] text-slate-500 text-center">
                مقارنة داخل السيناريو فقط · ليست درجات نفسية
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ScenarioContext;