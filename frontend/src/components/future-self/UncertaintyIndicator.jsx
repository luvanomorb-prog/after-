// frontend/src/components/future-self/UncertaintyIndicator.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoWarningOutline, 
  IoInformationOutline,
  IoChevronDown,
  IoChevronUp,
  IoClose,
  IoAlertCircle,
  IoCheckmarkCircle,
  IoHelpCircle,
  IoTimeOutline,
  IoGitBranchOutline,
  IoPeopleOutline,
  IoBusinessOutline,
  IoGlobeOutline,
  IoPulseOutline,
  IoStatsChartOutline
} from 'react-icons/io5';

const UncertaintyIndicator = ({ 
  uncertainties = [], 
  onClick,
  size = 'medium',
  showDetails = false,
  className = '',
  onClose,
  compact = false,
  showStatistics = true,
  variant = 'default' // 'default' | 'minimal' | 'detailed'
}) => {
  const [isExpanded, setIsExpanded] = useState(showDetails);
  const [selectedUncertainty, setSelectedUncertainty] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [pulseIntensity, setPulseIntensity] = useState(0);
  const indicatorRef = useRef(null);

  // تأثيرات الحركة التلقائية
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationProgress(prev => (prev + 1) % 100);
      setPulseIntensity(prev => Math.sin(prev + 0.1) * 0.5 + 0.5);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // حساب مستوى عدم اليقين الكلي
  const overallLevel = calculateOverallLevel(uncertainties);
  const highCount = uncertainties.filter(u => u.level === 'high').length;
  const mediumCount = uncertainties.filter(u => u.level === 'medium').length;
  const lowCount = uncertainties.filter(u => u.level === 'low').length;
  
  // حساب المتوسط المرجح
  const weightedScore = calculateWeightedScore(uncertainties);

  // الحصول على لون المؤشر
  const getIndicatorColor = (level) => {
    const colors = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#34d399',
      unknown: '#6b7280'
    };
    return colors[level] || colors.unknown;
  };

  // الحصول على أيقونة المؤشر
  const getIndicatorIcon = (level) => {
    const icons = {
      high: <IoAlertCircle className="w-4 h-4" />,
      medium: <IoWarningOutline className="w-4 h-4" />,
      low: <IoCheckmarkCircle className="w-4 h-4" />,
      unknown: <IoHelpCircle className="w-4 h-4" />
    };
    return icons[level] || icons.unknown;
  };

  // الحصول على تسمية المستوى
  const getLevelLabel = (level) => {
    const labels = {
      high: 'مرتفع',
      medium: 'متوسط',
      low: 'منخفض',
      unknown: 'غير معروف'
    };
    return labels[level] || labels.unknown;
  };

  // الحصول على أيقونة الفئة
  const getCategoryIcon = (category) => {
    const icons = {
      'direct': <IoInformationOutline className="w-3 h-3" />,
      'assumption': <IoHelpCircle className="w-3 h-3" />,
      'decision': <IoGitBranchOutline className="w-3 h-3" />,
      'memory': <IoTimeOutline className="w-3 h-3" />,
      'external': <IoGlobeOutline className="w-3 h-3" />,
      'contradiction': <IoAlertCircle className="w-3 h-3" />,
      'temporal': <IoTimeOutline className="w-3 h-3" />,
      'relationship': <IoPeopleOutline className="w-3 h-3" />,
      'goal': <IoBusinessOutline className="w-3 h-3" />
    };
    return icons[category] || <IoHelpCircle className="w-3 h-3" />;
  };

  // الحصول على تسمية الفئة
  const getCategoryLabel = (category) => {
    const labels = {
      'direct': 'مباشر',
      'assumption': 'افتراض',
      'decision': 'قرار',
      'memory': 'ذاكرة',
      'external': 'خارجي',
      'contradiction': 'تناقض',
      'temporal': 'زمني',
      'relationship': 'علاقة',
      'goal': 'هدف'
    };
    return labels[category] || category;
  };

  // الحصول على مستوى الأهمية
  const getImportanceLabel = (impact) => {
    const labels = {
      'high': 'مرتفع',
      'medium': 'متوسط',
      'low': 'منخفض'
    };
    return labels[impact] || impact;
  };

  // حساب مستوى عدم اليقين الكلي
  function calculateOverallLevel(uncertainties) {
    if (!uncertainties || uncertainties.length === 0) return 'low';
    
    const high = uncertainties.filter(u => u.level === 'high').length;
    const medium = uncertainties.filter(u => u.level === 'medium').length;
    
    const total = uncertainties.length;
    const highRatio = high / total;
    const mediumRatio = medium / total;
    
    if (highRatio > 0.3) return 'high';
    if (highRatio > 0.15 || mediumRatio > 0.4) return 'medium';
    return 'low';
  }

  // حساب المتوسط المرجح
  function calculateWeightedScore(uncertainties) {
    if (!uncertainties || uncertainties.length === 0) return 0;
    
    const weights = { high: 3, medium: 2, low: 1 };
    const totalWeight = uncertainties.reduce((sum, u) => {
      return sum + (weights[u.level] || 1);
    }, 0);
    
    const maxWeight = uncertainties.length * 3;
    return Math.min(totalWeight / maxWeight, 1);
  }

  // حجم المؤشر
  const sizeClasses = {
    small: 'w-8 h-8 text-xs',
    medium: 'w-10 h-10 text-sm',
    large: 'w-12 h-12 text-base'
  };

  // تنسيق مدمج
  if (compact) {
    return (
      <button
        onClick={() => {
          setIsExpanded(!isExpanded);
          if (onClick) onClick();
        }}
        className={`
          relative flex items-center gap-1.5 px-2 py-1 rounded-full
          transition-all duration-300 text-[8px]
          ${className}
        `}
        style={{
          backgroundColor: `${getIndicatorColor(overallLevel)}15`,
          borderColor: `${getIndicatorColor(overallLevel)}30`,
          border: '1px solid'
        }}
      >
        <span style={{ color: getIndicatorColor(overallLevel) }}>
          {getIndicatorIcon(overallLevel)}
        </span>
        <span style={{ color: getIndicatorColor(overallLevel) }}>
          {uncertainties.length}
        </span>
        <span className="text-slate-500">
          {getLevelLabel(overallLevel)}
        </span>
      </button>
    );
  }

  // تنسيق مفصل
  if (variant === 'detailed') {
    return (
      <div className={`relative ${className}`}>
        {/* بطاقة مفصلة */}
        <div 
          className="bg-[#0a0a0e] border border-slate-800/50 rounded-xl p-4"
          style={{
            borderColor: `${getIndicatorColor(overallLevel)}30`
          }}
        >
          {/* الرأس */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getIndicatorColor(overallLevel) }}
              />
              <div>
                <div className="text-sm font-light text-white">
                  حالات عدم اليقين
                </div>
                <div className="text-[8px] text-slate-500">
                  {uncertainties.length} حالة مكتشفة
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span 
                className="text-[9px] px-2 py-1 rounded-full"
                style={{
                  color: getIndicatorColor(overallLevel),
                  backgroundColor: `${getIndicatorColor(overallLevel)}20`
                }}
              >
                {getLevelLabel(overallLevel)}
              </span>
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-1 rounded hover:bg-slate-800/50 transition"
                >
                  <IoClose className="w-3 h-3 text-slate-400" />
                </button>
              )}
            </div>
          </div>

          {/* المتوسط المرجح */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-[8px] text-slate-500 mb-1">
              <span>درجة عدم اليقين</span>
              <span>{Math.round(weightedScore * 100)}%</span>
            </div>
            <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: getIndicatorColor(overallLevel) }}
                initial={{ width: 0 }}
                animate={{ width: `${weightedScore * 100}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>

          {/* إحصائيات سريعة */}
          {showStatistics && (
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="text-center p-2 rounded-lg bg-slate-900/30 border border-slate-800/30">
                <div className="text-[8px] text-slate-500">مرتفع</div>
                <div className="text-sm text-red-400">{highCount}</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-slate-900/30 border border-slate-800/30">
                <div className="text-[8px] text-slate-500">متوسط</div>
                <div className="text-sm text-amber-400">{mediumCount}</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-slate-900/30 border border-slate-800/30">
                <div className="text-[8px] text-slate-500">منخفض</div>
                <div className="text-sm text-emerald-400">{lowCount}</div>
              </div>
            </div>
          )}

          {/* قائمة حالات عدم اليقين */}
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {uncertainties.map((uncertainty, index) => (
              <motion.div
                key={uncertainty.id || index}
                className="p-2 rounded-lg hover:bg-slate-800/30 cursor-pointer transition
                           border border-transparent hover:border-slate-700/30"
                onClick={() => setSelectedUncertainty(
                  selectedUncertainty === uncertainty.id ? null : uncertainty.id
                )}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <div className="flex items-start gap-2">
                  <div className="mt-0.5" style={{ color: getIndicatorColor(uncertainty.level) }}>
                    {getIndicatorIcon(uncertainty.level)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[9px] text-slate-300 leading-relaxed line-clamp-2">
                        {uncertainty.description}
                      </p>
                      <span 
                        className="text-[7px] px-1.5 py-0.5 rounded-full whitespace-nowrap"
                        style={{
                          color: getIndicatorColor(uncertainty.level),
                          backgroundColor: `${getIndicatorColor(uncertainty.level)}20`
                        }}
                      >
                        {getLevelLabel(uncertainty.level)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[7px] text-slate-500 flex items-center gap-0.5">
                        {getCategoryIcon(uncertainty.category)}
                        {getCategoryLabel(uncertainty.category)}
                      </span>
                      {uncertainty.impact && (
                        <span className="text-[7px] text-slate-500">
                          تأثر: {getImportanceLabel(uncertainty.impact)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // الوضع الافتراضي - مؤشر مع قائمة منسدلة
  return (
    <div className={`relative ${className}`} ref={indicatorRef}>
      {/* المؤشر الرئيسي */}
      <button
        onClick={() => {
          setIsExpanded(!isExpanded);
          if (onClick) onClick();
        }}
        className={`
          relative flex items-center gap-2 px-3 py-1.5 rounded-full
          transition-all duration-300
          hover:bg-opacity-20
          ${sizeClasses[size] || sizeClasses.medium}
        `}
        style={{
          backgroundColor: `${getIndicatorColor(overallLevel)}15`,
          borderColor: `${getIndicatorColor(overallLevel)}30`,
          border: '1px solid'
        }}
      >
        {/* أيقونة متحركة */}
        <motion.div
          className="relative"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{ color: getIndicatorColor(overallLevel) }}
        >
          {getIndicatorIcon(overallLevel)}
        </motion.div>

        {/* العدد */}
        <span className="text-[9px] font-light" style={{ color: getIndicatorColor(overallLevel) }}>
          {uncertainties.length}
        </span>

        {/* السهم */}
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          style={{ color: getIndicatorColor(overallLevel) }}
        >
          <IoChevronDown className="w-3 h-3 opacity-50" />
        </motion.div>

        {/* شريط التحميل المتحرك */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 overflow-hidden rounded-b-full">
          <motion.div
            className="h-full"
            style={{ 
              backgroundColor: getIndicatorColor(overallLevel),
              opacity: 0.5
            }}
            animate={{
              width: ['0%', '100%', '0%']
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        </div>

        {/* نبض عالي المستوى */}
        {overallLevel === 'high' && (
          <motion.div
            className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: getIndicatorColor(overallLevel) }}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        )}
      </button>

      {/* القائمة المنسدلة */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="absolute top-full mt-2 right-0 w-80 max-h-96 overflow-y-auto
                       bg-[#0a0a0e] border border-slate-800/50 rounded-xl shadow-2xl
                       backdrop-blur-xl z-50"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {/* الرأس */}
            <div className="sticky top-0 bg-[#0a0a0e]/95 backdrop-blur-sm px-4 py-3 border-b border-slate-800/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">حالات عدم اليقين</span>
                  <span className="text-[8px] px-2 py-0.5 rounded-full bg-slate-800/50 text-slate-500">
                    {uncertainties.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] px-2 py-0.5 rounded-full" style={{
                    color: getIndicatorColor(overallLevel),
                    backgroundColor: `${getIndicatorColor(overallLevel)}20`
                  }}>
                    {getLevelLabel(overallLevel)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsExpanded(false);
                      if (onClose) onClose();
                    }}
                    className="p-1 rounded hover:bg-slate-800/50 transition"
                  >
                    <IoClose className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
              </div>
              
              {/* شريط المستوى */}
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: getIndicatorColor(overallLevel) }}
                    initial={{ width: 0 }}
                    animate={{ width: `${weightedScore * 100}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
                <span className="text-[7px] text-slate-500">
                  {Math.round(weightedScore * 100)}%
                </span>
              </div>
            </div>

            {/* قائمة حالات عدم اليقين */}
            <div className="p-2 space-y-1">
              {uncertainties.length > 0 ? (
                uncertainties.map((uncertainty, index) => (
                  <motion.div
                    key={uncertainty.id || index}
                    className={`p-3 rounded-lg cursor-pointer transition
                               border ${hoveredIndex === index ? 'border-slate-700/30 bg-slate-800/20' : 'border-transparent'}`}
                    onClick={() => setSelectedUncertainty(
                      selectedUncertainty === uncertainty.id ? null : uncertainty.id
                    )}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5" style={{ color: getIndicatorColor(uncertainty.level) }}>
                        {getIndicatorIcon(uncertainty.level)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[10px] text-slate-300 leading-relaxed">
                            {uncertainty.description}
                          </p>
                          <span className="text-[7px] px-2 py-0.5 rounded-full whitespace-nowrap"
                            style={{
                              color: getIndicatorColor(uncertainty.level),
                              backgroundColor: `${getIndicatorColor(uncertainty.level)}20`
                            }}>
                            {getLevelLabel(uncertainty.level)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                          <span className="text-[7px] text-slate-500 flex items-center gap-1">
                            {getCategoryIcon(uncertainty.category)}
                            {getCategoryLabel(uncertainty.category)}
                          </span>
                          
                          {uncertainty.impact && (
                            <span className="text-[7px] text-slate-500">
                              التأثير: {getImportanceLabel(uncertainty.impact)}
                            </span>
                          )}

                          {uncertainty.confidence !== undefined && (
                            <span className="text-[7px] text-slate-500">
                              الثقة: {Math.round(uncertainty.confidence * 100)}%
                            </span>
                          )}
                        </div>

                        {/* تفاصيل إضافية عند التوسيع */}
                        <AnimatePresence>
                          {selectedUncertainty === uncertainty.id && (
                            <motion.div
                              className="mt-2 pt-2 border-t border-slate-800/30 space-y-1"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                            >
                              {uncertainty.source && (
                                <div className="text-[7px] text-slate-500">
                                  المصدر: {uncertainty.source}
                                </div>
                              )}
                              {uncertainty.relatedEvents && uncertainty.relatedEvents.length > 0 && (
                                <div className="text-[7px] text-slate-500">
                                  الأحداث المرتبطة: {uncertainty.relatedEvents.join(', ')}
                                </div>
                              )}
                              {uncertainty.metadata && Object.keys(uncertainty.metadata).length > 0 && (
                                <div className="text-[7px] text-slate-500">
                                  {Object.entries(uncertainty.metadata).map(([key, value]) => (
                                    <div key={key}>{key}: {String(value)}</div>
                                  ))}
                                </div>
                              )}
                              {uncertainty.recommendation && (
                                <div className="text-[7px] text-purple-400/60 flex items-center gap-1 mt-1">
                                  <IoInformationOutline className="w-3 h-3" />
                                  {uncertainty.recommendation}
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500 text-sm">
                  <IoCheckmarkCircle className="w-8 h-8 mx-auto mb-2 text-emerald-400/30" />
                  لا توجد حالات عدم يقين
                </div>
              )}
            </div>

            {/* تذييل */}
            <div className="sticky bottom-0 bg-[#0a0a0e]/95 backdrop-blur-sm px-4 py-2 border-t border-slate-800/50">
              <div className="flex items-center justify-between text-[7px] text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-400/50" />
                    {highCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400/50" />
                    {mediumCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400/50" />
                    {lowCount}
                  </span>
                </div>
                <span>
                  {new Date().toLocaleTimeString('ar-AR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UncertaintyIndicator;