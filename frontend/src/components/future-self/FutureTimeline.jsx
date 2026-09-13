// frontend/src/components/future-self/FutureTimeline.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoClose, 
  IoTimeOutline, 
  IoCalendarOutline,
  IoArrowForward,
  IoArrowBack,
  IoCheckmarkCircle,
  IoWarningOutline,
  IoHelpCircle,
  IoLocationOutline,
  IoBusinessOutline,
  IoPeopleOutline,
  IoGlobeOutline,
  IoSparkles,
  IoInformationOutline,
  IoExpandOutline,
  IoContractOutline,
  IoDownloadOutline,
  IoShareOutline,
  IoPlayOutline,
  IoPauseOutline,
  IoRefreshOutline,
  IoFilterOutline,
  IoSearchOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';

const FutureTimeline = ({ 
  experiences = [], 
  onClose,
  onNavigateToYear,
  onSelectExperience,
  className = '',
  isOpen = true,
  variant = 'default', // 'default' | 'compact' | 'detailed' | 'horizontal'
  showControls = true,
  autoPlay = false
}) => {
  const [expandedItems, setExpandedItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewMode, setViewMode] = useState('chronological'); // 'chronological' | 'grouped' | 'impact'
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const timelineRef = useRef(null);
  const containerRef = useRef(null);
  const autoPlayRef = useRef(null);

  // بيانات افتراضية إذا لم يتم تمرير تجارب
  const defaultExperiences = [
    {
      id: 'exp1',
      year: 2026,
      title: 'نقطة البداية',
      description: 'بداية الرحلة نحو المستقبل',
      type: 'start',
      confidence: 0.9,
      impact: 'high',
      category: 'life',
      location: 'الحاضر',
      details: 'الانطلاق من الوضع الحالي مع طموحات جديدة'
    },
    {
      id: 'exp2',
      year: 2028,
      title: 'تغيير مهني',
      description: 'انتقال إلى مسار مهني جديد',
      type: 'career',
      confidence: 0.7,
      impact: 'high',
      category: 'work',
      location: 'مدينة جديدة',
      details: 'بداية مشوار مهني مختلف مع تحديات وفرص جديدة'
    },
    {
      id: 'exp3',
      year: 2030,
      title: 'توسع وتطور',
      description: 'نمو في المجال الجديد',
      type: 'growth',
      confidence: 0.8,
      impact: 'medium',
      category: 'work',
      location: 'نفس المكان',
      details: 'تطور مستمر في المسار المهني مع اكتساب خبرات جديدة'
    },
    {
      id: 'exp4',
      year: 2033,
      title: 'تحدي كبير',
      description: 'مواجهة صعوبات وتحديات',
      type: 'challenge',
      confidence: 0.6,
      impact: 'high',
      category: 'personal',
      location: 'متغير',
      details: 'فترة مليئة بالتحديات تتطلب صبراً ومرونة'
    },
    {
      id: 'exp5',
      year: 2036,
      title: 'استقرار ونضج',
      description: 'الوصول إلى مرحلة من الاستقرار',
      type: 'stabilize',
      confidence: 0.85,
      impact: 'medium',
      category: 'life',
      location: 'مستقر',
      details: 'بناء حياة مستقرة بعد تجاوز التحديات'
    },
    {
      id: 'exp6',
      year: 2040,
      title: 'الوجهة',
      description: 'الوصول إلى الهدف المنشود',
      type: 'destination',
      confidence: 0.75,
      impact: 'high',
      category: 'achievement',
      location: 'المكان المنشود',
      details: 'تحقيق الأهداف الكبرى في المسار المختار'
    }
  ];

  const data = experiences.length > 0 ? experiences : defaultExperiences;

  // تصفية التجارب
  const filteredData = data.filter(item => {
    // تصفية حسب النوع
    if (filterType !== 'all' && item.type !== filterType) return false;
    
    // تصفية حسب البحث
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const titleMatch = item.title?.toLowerCase().includes(query);
      const descMatch = item.description?.toLowerCase().includes(query);
      const detailsMatch = item.details?.toLowerCase().includes(query);
      const locationMatch = item.location?.toLowerCase().includes(query);
      if (!titleMatch && !descMatch && !detailsMatch && !locationMatch) return false;
    }
    
    return true;
  });

  // الحصول على أنواع التجارب الفريدة
  const uniqueTypes = ['all', ...new Set(data.map(item => item.type))];

  // الحصول على لون نوع التجربة
  const getExperienceColor = (type) => {
    const colors = {
      start: '#60a5fa',
      career: '#f59e0b',
      growth: '#34d399',
      challenge: '#ef4444',
      stabilize: '#8b5cf6',
      destination: '#ec4899',
      achievement: '#f472b6',
      learning: '#06b6d4',
      relationship: '#fb923c',
      health: '#10b981',
      financial: '#f59e0b',
      personal: '#a78bfa',
      travel: '#34d399',
      life: '#60a5fa',
      work: '#f59e0b',
      default: '#6b7280'
    };
    return colors[type] || colors.default;
  };

  // الحصول على أيقونة نوع التجربة
  const getExperienceIcon = (type) => {
    const icons = {
      start: <IoCalendarOutline className="w-4 h-4" />,
      career: <IoBusinessOutline className="w-4 h-4" />,
      growth: <IoSparkles className="w-4 h-4" />,
      challenge: <IoWarningOutline className="w-4 h-4" />,
      stabilize: <IoCheckmarkCircle className="w-4 h-4" />,
      destination: <IoGlobeOutline className="w-4 h-4" />,
      achievement: <IoCheckmarkCircle className="w-4 h-4" />,
      learning: <IoHelpCircle className="w-4 h-4" />,
      relationship: <IoPeopleOutline className="w-4 h-4" />,
      health: <IoCheckmarkCircle className="w-4 h-4" />,
      financial: <IoBusinessOutline className="w-4 h-4" />,
      personal: <IoInformationOutline className="w-4 h-4" />,
      travel: <IoLocationOutline className="w-4 h-4" />,
      life: <IoTimeOutline className="w-4 h-4" />,
      work: <IoBusinessOutline className="w-4 h-4" />,
      default: <IoTimeOutline className="w-4 h-4" />
    };
    return icons[type] || icons.default;
  };

  // الحصول على تسمية نوع التجربة
  const getExperienceTypeLabel = (type) => {
    const labels = {
      start: 'بداية',
      career: 'مهني',
      growth: 'نمو',
      challenge: 'تحدي',
      stabilize: 'استقرار',
      destination: 'وجهة',
      achievement: 'إنجاز',
      learning: 'تعلم',
      relationship: 'علاقات',
      health: 'صحة',
      financial: 'مالي',
      personal: 'شخصي',
      travel: 'سفر',
      life: 'حياة',
      work: 'عمل',
      default: 'تجربة'
    };
    return labels[type] || labels.default;
  };

  // الحصول على مستوى التأثير
  const getImpactLabel = (impact) => {
    const labels = {
      high: 'مرتفع',
      medium: 'متوسط',
      low: 'منخفض'
    };
    return labels[impact] || impact;
  };

  // الحصول على لون التأثير
  const getImpactColor = (impact) => {
    const colors = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#34d399'
    };
    return colors[impact] || colors.medium;
  };

  // تبديل توسيع عنصر
  const toggleItemExpand = (id) => {
    setExpandedItems(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  // اختيار عنصر
  const handleItemSelect = (item, index) => {
    setSelectedItem(selectedItem === index ? null : index);
    if (onSelectExperience) {
      onSelectExperience(item);
    }
    if (onNavigateToYear && item.year) {
      onNavigateToYear(item.year);
    }
  };

  // التنقل التلقائي
  useEffect(() => {
    if (isPlaying && filteredData.length > 0) {
      autoPlayRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % filteredData.length);
      }, 3000);
    } else {
      clearInterval(autoPlayRef.current);
    }
    return () => clearInterval(autoPlayRef.current);
  }, [isPlaying, filteredData.length]);

  // تحديث العنصر المحدد عند تغيير المؤشر
  useEffect(() => {
    if (filteredData[currentIndex]) {
      handleItemSelect(filteredData[currentIndex], currentIndex);
    }
  }, [currentIndex]);

  // تصدير الجدول الزمني
  const handleExport = () => {
    const exportData = {
      timeline: data.map(item => ({
        year: item.year,
        title: item.title,
        description: item.description,
        type: item.type,
        confidence: item.confidence,
        impact: item.impact
      })),
      totalItems: data.length,
      date: new Date().toISOString()
    };
    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `future-timeline-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('تم تصدير الجدول الزمني');
  };

  // حساب التقدم الكلي
  const calculateOverallProgress = () => {
    if (filteredData.length === 0) return 0;
    const currentYear = new Date().getFullYear();
    const sorted = [...filteredData].sort((a, b) => a.year - b.year);
    const firstYear = sorted[0]?.year || currentYear;
    const lastYear = sorted[sorted.length - 1]?.year || currentYear + 10;
    
    if (currentYear <= firstYear) return 0;
    if (currentYear >= lastYear) return 100;
    
    return ((currentYear - firstYear) / (lastYear - firstYear)) * 100;
  };

  // عرض مدمج
  if (variant === 'compact') {
    return (
      <motion.div
        className={`bg-[#0a0a0e] border border-slate-800/50 rounded-xl p-3 ${className}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <IoTimeOutline className="w-4 h-4 text-purple-400" />
            <span className="text-[10px] text-slate-300">الجدول الزمني</span>
          </div>
          <span className="text-[8px] text-slate-500">
            {filteredData.length} تجربة
          </span>
        </div>
        
        <div className="relative h-1 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-500"
            style={{ 
              width: `${calculateOverallProgress()}%`,
              background: 'linear-gradient(90deg, #60a5fa, #8b5cf6, #ec4899)'
            }}
          />
        </div>
        
        <div className="flex items-center justify-between mt-1">
          <span className="text-[7px] text-slate-500">
            {filteredData[0]?.year || '—'}
          </span>
          <span className="text-[7px] text-slate-500">
            {filteredData[filteredData.length - 1]?.year || '—'}
          </span>
        </div>
      </motion.div>
    );
  }

  // عرض أفقي
  if (variant === 'horizontal') {
    return (
      <motion.div
        className={`bg-[#0a0a0e] border border-slate-800/50 rounded-xl overflow-hidden ${className}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <IoTimeOutline className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-light text-white">الجدول الزمني</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1 rounded hover:bg-slate-800/50 transition text-slate-400"
            >
              {isPlaying ? <IoPauseOutline className="w-4 h-4" /> : <IoPlayOutline className="w-4 h-4" />}
            </button>
            {onClose && (
              <button onClick={onClose} className="p-1 rounded hover:bg-slate-800/50 transition">
                <IoClose className="w-4 h-4 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        <div className="p-4 overflow-x-auto">
          <div className="flex items-center gap-4 min-w-max">
            {filteredData.map((item, index) => (
              <motion.div
                key={item.id || index}
                className="flex-shrink-0 w-40 p-3 rounded-lg border transition-all duration-300 cursor-pointer"
                style={{
                  borderColor: selectedItem === index ? getExperienceColor(item.type) : 'rgba(51,65,85,0.3)',
                  backgroundColor: selectedItem === index ? `${getExperienceColor(item.type)}10` : 'rgba(15,23,42,0.3)'
                }}
                onClick={() => handleItemSelect(item, index)}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ color: getExperienceColor(item.type) }}>
                    {getExperienceIcon(item.type)}
                  </span>
                  <span className="text-[10px] text-slate-500">{item.year}</span>
                </div>
                <div className="text-xs text-white font-light line-clamp-2">{item.title}</div>
                <div className="text-[8px] text-slate-500 mt-1 line-clamp-1">{item.description}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  // عرض مفصل
  if (variant === 'detailed') {
    return (
      <motion.div
        className={`bg-[#0a0a0e] border border-slate-800/50 rounded-xl overflow-hidden ${className}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <IoTimeOutline className="w-5 h-5 text-purple-400" />
            <div>
              <h4 className="text-sm font-light text-white">الجدول الزمني للمستقبل</h4>
              <p className="text-[8px] text-slate-500">
                {filteredData.length} تجربة · {new Date().getFullYear()} - {filteredData[filteredData.length - 1]?.year || 'المستقبل'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[8px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {Math.round(calculateOverallProgress())}% مكتمل
            </span>
            {onClose && (
              <button onClick={onClose} className="p-1 rounded hover:bg-slate-800/50 transition">
                <IoClose className="w-4 h-4 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredData.map((item, index) => (
              <motion.div
                key={item.id || index}
                className={`p-3 rounded-lg border transition-all duration-300 cursor-pointer
                           ${selectedItem === index ? 'border-purple-500/30 bg-purple-500/5' : 'border-slate-800/30 bg-slate-900/20'}`}
                onClick={() => handleItemSelect(item, index)}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.03 }}
              >
                <div className="flex items-start gap-3">
                  <div 
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{ backgroundColor: getExperienceColor(item.type) }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-light text-white">{item.title}</span>
                        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-800/50 text-slate-400">
                          {item.year}
                        </span>
                      </div>
                      <span 
                        className="text-[7px] px-1.5 py-0.5 rounded-full"
                        style={{
                          color: getExperienceColor(item.type),
                          backgroundColor: `${getExperienceColor(item.type)}20`
                        }}
                      >
                        {getExperienceTypeLabel(item.type)}
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-1 line-clamp-2">{item.description}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {item.confidence && (
                        <span className="text-[7px] text-slate-500 flex items-center gap-1">
                          <span 
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: item.confidence > 0.7 ? '#34d399' : item.confidence > 0.4 ? '#f59e0b' : '#ef4444' }}
                          />
                          {Math.round(item.confidence * 100)}% ثقة
                        </span>
                      )}
                      {item.impact && (
                        <span className="text-[7px] text-slate-500 flex items-center gap-1">
                          <span 
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: getImpactColor(item.impact) }}
                          />
                          {getImpactLabel(item.impact)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  // العرض الافتراضي - جدول زمني كامل
  return (
    <motion.div
      className={`bg-[#0a0a0e] border border-slate-800/50 rounded-xl overflow-hidden ${className}`}
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        width: isFullscreen ? '100vw' : 'auto',
        height: isFullscreen ? '100vh' : 'auto',
        position: isFullscreen ? 'fixed' : 'relative',
        top: isFullscreen ? 0 : 'auto',
        left: isFullscreen ? 0 : 'auto',
        zIndex: isFullscreen ? 100 : 1,
        borderRadius: isFullscreen ? 0 : '12px'
      }}
    >
      {/* الرأس */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/50 bg-slate-900/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <IoTimeOutline className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h4 className="text-sm font-light text-white">الجدول الزمني</h4>
            <p className="text-[8px] text-slate-500">
              {filteredData.length} تجربة · {filteredData[0]?.year || '—'} - {filteredData[filteredData.length - 1]?.year || '—'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {showControls && (
            <>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-1 rounded transition ${showFilters ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-slate-800/50 text-slate-400'}`}
              >
                <IoFilterOutline className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1 rounded hover:bg-slate-800/50 transition text-slate-400"
              >
                {isPlaying ? <IoPauseOutline className="w-3.5 h-3.5" /> : <IoPlayOutline className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleExport}
                className="p-1 rounded hover:bg-slate-800/50 transition text-slate-400"
              >
                <IoDownloadOutline className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1 rounded hover:bg-slate-800/50 transition text-slate-400"
              >
                {isFullscreen ? <IoContractOutline className="w-3.5 h-3.5" /> : <IoExpandOutline className="w-3.5 h-3.5" />}
              </button>
            </>
          )}
          {onClose && (
            <button onClick={onClose} className="p-1 rounded hover:bg-slate-800/50 transition">
              <IoClose className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* شريط التقدم */}
      <div className="px-4 py-2 border-b border-slate-800/30 bg-slate-900/10">
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #60a5fa, #8b5cf6, #ec4899)'
              }}
              initial={{ width: 0 }}
              animate={{ width: `${calculateOverallProgress()}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
          <span className="text-[8px] text-slate-500 whitespace-nowrap">
            {Math.round(calculateOverallProgress())}%
          </span>
        </div>
      </div>

      {/* الفلاتر والبحث */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            className="px-4 py-3 border-b border-slate-800/30 bg-slate-900/10"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-slate-800/30 rounded-full px-2 py-1">
                <IoSearchOutline className="w-3 h-3 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث..."
                  className="bg-transparent border-none outline-none text-[9px] text-slate-300 placeholder-slate-500 w-24"
                  dir="rtl"
                />
              </div>
              {uniqueTypes.map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`text-[8px] px-2 py-1 rounded-full transition ${
                    filterType === type
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/20'
                      : 'bg-slate-800/30 text-slate-400 hover:bg-slate-700/30'
                  }`}
                >
                  {type === 'all' ? 'الكل' : getExperienceTypeLabel(type)}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* الجدول الزمني */}
      <div 
        className="p-4 overflow-y-auto"
        style={{ 
          maxHeight: isFullscreen ? 'calc(100vh - 180px)' : '400px',
          transform: `scale(${zoomLevel})`,
          transformOrigin: 'center top'
        }}
        ref={timelineRef}
      >
        <div className="relative">
          {/* الخط العمودي */}
          <div className="absolute right-5 top-0 bottom-0 w-0.5 bg-slate-800/50" />

          {/* الأحداث */}
          <div className="space-y-4">
            {filteredData.map((item, index) => {
              const isExpanded = expandedItems.includes(item.id || index);
              const isSelected = selectedItem === index;

              return (
                <motion.div
                  key={item.id || index}
                  className="relative flex items-start gap-4 group"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onMouseEnter={() => setHoveredItem(index)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  {/* النقطة الزمنية */}
                  <div className="relative z-10 flex-shrink-0 w-10 h-10 flex items-center justify-center">
                    <div 
                      className="w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 flex items-center justify-center"
                      style={{ 
                        borderColor: getExperienceColor(item.type),
                        backgroundColor: isSelected ? getExperienceColor(item.type) : 'transparent'
                      }}
                    >
                      {isSelected && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </div>
                    {isSelected && (
                      <motion.div
                        className="absolute inset-0 rounded-full"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1.5 }}
                        style={{ 
                          borderColor: getExperienceColor(item.type),
                          backgroundColor: `${getExperienceColor(item.type)}20`
                        }}
                      />
                    )}
                    <div className="absolute -top-2 text-[8px] text-slate-500">
                      {item.year}
                    </div>
                  </div>

                  {/* المحتوى */}
                  <div className="flex-1 min-w-0 pt-1">
                    <div 
                      className={`
                        p-3 rounded-lg border transition-all duration-300 cursor-pointer
                        ${isSelected 
                          ? 'border-purple-500/30 bg-purple-500/5' 
                          : 'border-slate-800/30 bg-slate-900/20 hover:bg-slate-800/20'
                        }
                        ${hoveredItem === index ? 'border-slate-700/50' : ''}
                      `}
                      onClick={() => {
                        toggleItemExpand(item.id || index);
                        handleItemSelect(item, index);
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-light text-white">
                              {item.title}
                            </span>
                            <span 
                              className="text-[7px] px-1.5 py-0.5 rounded-full"
                              style={{
                                color: getExperienceColor(item.type),
                                backgroundColor: `${getExperienceColor(item.type)}20`
                              }}
                            >
                              {getExperienceTypeLabel(item.type)}
                            </span>
                          </div>
                          
                          <p className="text-[9px] text-slate-400 mt-1 line-clamp-2">
                            {item.description}
                          </p>

                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            {item.confidence !== undefined && (
                              <span className="text-[7px] text-slate-500 flex items-center gap-1">
                                <span 
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ 
                                    backgroundColor: item.confidence > 0.7 ? '#34d399' : 
                                                     item.confidence > 0.4 ? '#f59e0b' : '#ef4444' 
                                  }}
                                />
                                {Math.round(item.confidence * 100)}% ثقة
                              </span>
                            )}
                            {item.impact && (
                              <span className="text-[7px] text-slate-500 flex items-center gap-1">
                                <span 
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: getImpactColor(item.impact) }}
                                />
                                تأثير: {getImpactLabel(item.impact)}
                              </span>
                            )}
                            {item.location && (
                              <span className="text-[7px] text-slate-500 flex items-center gap-1">
                                <IoLocationOutline className="w-3 h-3" />
                                {item.location}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          {getExperienceIcon(item.type)}
                        </div>
                      </div>

                      {/* تفاصيل إضافية عند التوسيع */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            className="mt-3 pt-3 border-t border-slate-800/30 space-y-2"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                          >
                            {item.details && (
                              <div className="text-[9px] text-slate-400">
                                <span className="text-slate-500">التفاصيل: </span>
                                {item.details}
                              </div>
                            )}
                            {item.category && (
                              <div className="text-[9px] text-slate-400">
                                <span className="text-slate-500">الفئة: </span>
                                {item.category}
                              </div>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onNavigateToYear && item.year) {
                                  onNavigateToYear(item.year);
                                  toast.info(`الانتقال إلى ${item.year}`);
                                }
                              }}
                              className="text-[8px] text-purple-400 hover:text-purple-300 transition flex items-center gap-1"
                            >
                              <IoCalendarOutline className="w-3 h-3" />
                              الانتقال إلى {item.year}
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* التذييل */}
      <div className="px-4 py-2 border-t border-slate-800/50 bg-slate-900/20">
        <div className="flex items-center justify-between text-[7px] text-slate-500">
          <div className="flex items-center gap-4">
            <span>{filteredData.length} تجربة</span>
            <span>•</span>
            <span>المؤشر: {currentIndex + 1}/{filteredData.length}</span>
            {isPlaying && (
              <span className="text-emerald-400/60 flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                تشغيل تلقائي
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentIndex(prev => Math.max(prev - 1, 0))}
              className="hover:text-slate-300 transition"
              disabled={currentIndex === 0}
            >
              <IoArrowBack className="w-3 h-3" />
            </button>
            <button
              onClick={() => setCurrentIndex(prev => Math.min(prev + 1, filteredData.length - 1))}
              className="hover:text-slate-300 transition"
              disabled={currentIndex === filteredData.length - 1}
            >
              <IoArrowForward className="w-3 h-3" />
            </button>
            <button
              onClick={() => {
                setCurrentIndex(0);
                toast.info('تم إعادة التعيين');
              }}
              className="hover:text-slate-300 transition"
            >
              <IoRefreshOutline className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FutureTimeline;