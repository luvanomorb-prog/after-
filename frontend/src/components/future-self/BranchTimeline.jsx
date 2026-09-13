// frontend/src/components/future-self/BranchTimeline.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoClose, 
  IoTimeOutline, 
  IoGitBranchOutline,
  IoArrowForward,
  IoArrowBack,
  IoCheckmarkCircle,
  IoWarningOutline,
  IoHelpCircle,
  IoCalendarOutline,
  IoLocationOutline,
  IoBusinessOutline,
  IoPeopleOutline,
  IoGlobeOutline,
  IoSparkles,
  IoInformationOutline,
  IoExpandOutline,
  IoContractOutline,
  IoDownloadOutline,
  IoShareOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';

const BranchTimeline = ({ 
  branch, 
  onClose,
  onNavigateToYear,
  onBranchSelect,
  className = '',
  isOpen = true,
  variant = 'default' // 'default' | 'compact' | 'detailed'
}) => {
  const [expandedEvents, setExpandedEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [timelineMode, setTimelineMode] = useState('linear'); // 'linear' | 'radial' | 'grid'
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredEvent, setHoveredEvent] = useState(null);
  
  const timelineRef = useRef(null);
  const containerRef = useRef(null);

  // بيانات افتراضية إذا لم يتم تمرير فرع
  const defaultBranch = {
    id: 'default-branch',
    name: 'المسار البديل',
    description: 'استكشاف مسار مختلف للمستقبل',
    type: 'general',
    assumptions: ['افتراض 1', 'افتراض 2'],
    consequences: ['نتيجة 1', 'نتيجة 2'],
    timeline: [
      { year: 2026, event: 'نقطة البداية', type: 'start', confidence: 0.9 },
      { year: 2028, event: 'قرار رئيسي', type: 'decision', confidence: 0.7 },
      { year: 2030, event: 'تغيير المسار', type: 'change', confidence: 0.6 },
      { year: 2033, event: 'تثبيت', type: 'stabilize', confidence: 0.7 },
      { year: 2036, event: 'نضج', type: 'mature', confidence: 0.8 },
      { year: 2040, event: 'الوجهة النهائية', type: 'destination', confidence: 0.7 }
    ],
    uncertainty: 0.6,
    createdAt: new Date().toISOString(),
    status: 'active'
  };

  const data = branch || defaultBranch;
  const events = data.timeline || [];

  // الحصول على لون نوع الحدث
  const getEventColor = (type) => {
    const colors = {
      start: '#60a5fa',
      decision: '#f59e0b',
      change: '#a78bfa',
      stabilize: '#34d399',
      mature: '#ec4899',
      destination: '#8b5cf6',
      milestone: '#f472b6',
      challenge: '#fb923c',
      success: '#34d399',
      default: '#6b7280'
    };
    return colors[type] || colors.default;
  };

  // الحصول على أيقونة نوع الحدث
  const getEventIcon = (type) => {
    const icons = {
      start: <IoCalendarOutline className="w-4 h-4" />,
      decision: <IoGitBranchOutline className="w-4 h-4" />,
      change: <IoArrowForward className="w-4 h-4" />,
      stabilize: <IoCheckmarkCircle className="w-4 h-4" />,
      mature: <IoSparkles className="w-4 h-4" />,
      destination: <IoGlobeOutline className="w-4 h-4" />,
      milestone: <IoLocationOutline className="w-4 h-4" />,
      challenge: <IoWarningOutline className="w-4 h-4" />,
      success: <IoCheckmarkCircle className="w-4 h-4" />,
      default: <IoTimeOutline className="w-4 h-4" />
    };
    return icons[type] || icons.default;
  };

  // الحصول على تسمية نوع الحدث
  const getEventTypeLabel = (type) => {
    const labels = {
      start: 'بداية',
      decision: 'قرار',
      change: 'تغيير',
      stabilize: 'تثبيت',
      mature: 'نضج',
      destination: 'وجهة',
      milestone: 'محطة',
      challenge: 'تحدي',
      success: 'نجاح',
      default: 'حدث'
    };
    return labels[type] || labels.default;
  };

  // الحصول على مستوى الثقة
  const getConfidenceLabel = (confidence) => {
    if (confidence >= 0.8) return 'مرتفع';
    if (confidence >= 0.5) return 'متوسط';
    return 'منخفض';
  };

  // الحصول على لون الثقة
  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return '#34d399';
    if (confidence >= 0.5) return '#f59e0b';
    return '#ef4444';
  };

  // تبديل توسيع حدث
  const toggleEventExpand = (index) => {
    setExpandedEvents(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  // اختيار حدث
  const handleEventSelect = (event, index) => {
    setSelectedEvent(selectedEvent === index ? null : index);
    if (onNavigateToYear && event.year) {
      onNavigateToYear(event.year);
    }
  };

  // تغيير وضع العرض
  const toggleTimelineMode = () => {
    const modes = ['linear', 'radial', 'grid'];
    const currentIndex = modes.indexOf(timelineMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setTimelineMode(modes[nextIndex]);
    toast.info(`وضع العرض: ${modes[nextIndex]}`);
  };

  // تكبير/تصغير
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.1, 1.5));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.1, 0.6));
  };

  // تصدير الجدول الزمني
  const handleExport = () => {
    const data = {
      branch: data.name,
      events: events.map(e => ({ year: e.year, event: e.event, type: e.type })),
      totalEvents: events.length,
      uncertainty: data.uncertainty
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timeline-${data.branch}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('تم تصدير الجدول الزمني');
  };

  // حساب تقدم الجدول الزمني
  const calculateProgress = () => {
    if (events.length === 0) return 0;
    const currentYear = new Date().getFullYear();
    const sortedEvents = [...events].sort((a, b) => a.year - b.year);
    const firstYear = sortedEvents[0]?.year || currentYear;
    const lastYear = sortedEvents[sortedEvents.length - 1]?.year || currentYear + 10;
    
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
            <span className="text-[10px] text-slate-300">{data.name}</span>
          </div>
          <span className="text-[8px] text-slate-500">
            {events.length} حدث
          </span>
        </div>
        
        {/* شريط زمني مصغر */}
        <div className="relative h-1 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-500"
            style={{ 
              width: `${calculateProgress()}%`,
              background: `linear-gradient(90deg, ${getEventColor('start')}, ${getEventColor('destination')})`
            }}
          />
        </div>
        
        <div className="flex items-center justify-between mt-1">
          <span className="text-[7px] text-slate-500">
            {events[0]?.year || '—'}
          </span>
          <span className="text-[7px] text-slate-500">
            {events[events.length - 1]?.year || '—'}
          </span>
        </div>
      </motion.div>
    );
  }

  // عرض مفصل
  if (variant === 'detailed') {
    return (
      <motion.div
        className={`bg-[#0a0a0e] border border-slate-800/50 rounded-xl overflow-hidden ${className}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.3 }}
      >
        {/* الرأس */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <IoGitBranchOutline className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <h4 className="text-sm font-light text-white">{data.name}</h4>
              <p className="text-[8px] text-slate-500">
                {events.length} حدث · {data.type}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[8px] px-2 py-0.5 rounded-full" style={{
              color: getEventColor('default'),
              backgroundColor: `${getEventColor('default')}20`
            }}>
              عدم يقين: {getConfidenceLabel(1 - (data.uncertainty || 0.5))}
            </span>
            {onClose && (
              <button onClick={onClose} className="p-1 rounded hover:bg-slate-800/50 transition">
                <IoClose className="w-4 h-4 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        {/* المحتوى */}
        <div className="p-4 max-h-96 overflow-y-auto">
          <div className="space-y-4">
            {events.map((event, index) => (
              <motion.div
                key={index}
                className={`p-3 rounded-lg border transition-all duration-300
                           ${selectedEvent === index ? 'border-purple-500/30 bg-purple-500/5' : 'border-slate-800/30 bg-slate-900/20'}`}
                onClick={() => handleEventSelect(event, index)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="flex items-start gap-3">
                  <div 
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{ backgroundColor: getEventColor(event.type) }}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-light text-white">{event.event}</span>
                        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-800/50 text-slate-400">
                          {event.year}
                        </span>
                      </div>
                      <span 
                        className="text-[7px] px-1.5 py-0.5 rounded-full"
                        style={{
                          color: getEventColor(event.type),
                          backgroundColor: `${getEventColor(event.type)}20`
                        }}
                      >
                        {getEventTypeLabel(event.type)}
                      </span>
                    </div>
                    {event.description && (
                      <p className="text-[9px] text-slate-400 mt-1">{event.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[7px] text-slate-500 flex items-center gap-1">
                        <IoTimeOutline className="w-3 h-3" />
                        {event.year}
                      </span>
                      {event.confidence && (
                        <span className="text-[7px] text-slate-500 flex items-center gap-1">
                          <span 
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: getConfidenceColor(event.confidence) }}
                          />
                          {getConfidenceLabel(event.confidence)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* التذييل */}
        <div className="px-4 py-2 border-t border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center justify-between text-[7px] text-slate-500">
            <span>تم الإنشاء: {new Date(data.createdAt).toLocaleDateString('ar-AR')}</span>
            <div className="flex items-center gap-3">
              <button onClick={handleExport} className="hover:text-slate-300 transition flex items-center gap-1">
                <IoDownloadOutline className="w-3 h-3" />
                تصدير
              </button>
              <button className="hover:text-slate-300 transition flex items-center gap-1">
                <IoShareOutline className="w-3 h-3" />
                مشاركة
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // العرض الافتراضي - جدول زمني تفاعلي كامل
  return (
    <motion.div
      className={`bg-[#0a0a0e] border border-slate-800/50 rounded-xl overflow-hidden ${className}`}
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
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
            <IoGitBranchOutline className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h4 className="text-sm font-light text-white">{data.name}</h4>
            <p className="text-[8px] text-slate-500">
              {events.length} حدث · {data.type} · {data.timeline?.length || 0} خطوات
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* أدوات التحكم */}
          <div className="flex items-center gap-1">
            <button
              onClick={toggleTimelineMode}
              className="p-1 rounded hover:bg-slate-800/50 transition text-slate-400 hover:text-white"
              title="تغيير وضع العرض"
            >
              <IoExpandOutline className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleZoomIn}
              className="p-1 rounded hover:bg-slate-800/50 transition text-slate-400 hover:text-white"
              title="تكبير"
            >
              <IoExpandOutline className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-1 rounded hover:bg-slate-800/50 transition text-slate-400 hover:text-white"
              title="تصغير"
            >
              <IoContractOutline className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="text-[8px] px-2 py-0.5 rounded-full" style={{
            color: getEventColor('default'),
            backgroundColor: `${getEventColor('default')}20`
          }}>
            {Math.round((1 - (data.uncertainty || 0.5)) * 100)}% يقين
          </span>
          {onClose && (
            <button onClick={onClose} className="p-1 rounded hover:bg-slate-800/50 transition">
              <IoClose className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* الجدول الزمني */}
      <div 
        className="p-4 overflow-y-auto"
        style={{ 
          maxHeight: isFullscreen ? 'calc(100vh - 120px)' : '400px',
          transform: `scale(${zoomLevel})`,
          transformOrigin: 'center top'
        }}
        ref={timelineRef}
      >
        <div className="relative">
          {/* الخط العمودي المركزي */}
          <div className="absolute right-4 top-0 bottom-0 w-0.5 bg-slate-800/50" />

          {/* الأحداث */}
          <div className="space-y-0">
            {events.map((event, index) => {
              const isExpanded = expandedEvents.includes(index);
              const isSelected = selectedEvent === index;

              return (
                <motion.div
                  key={index}
                  className="relative flex items-start gap-4 pb-6 last:pb-0 group"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onMouseEnter={() => setHoveredEvent(index)}
                  onMouseLeave={() => setHoveredEvent(null)}
                >
                  {/* النقطة الزمنية */}
                  <div className="relative z-10 flex-shrink-0 w-8 h-8 flex items-center justify-center">
                    <div 
                      className="w-3 h-3 rounded-full border-2 transition-all duration-300"
                      style={{ 
                        borderColor: getEventColor(event.type),
                        backgroundColor: isSelected ? getEventColor(event.type) : 'transparent'
                      }}
                    />
                    {isSelected && (
                      <motion.div
                        className="absolute inset-0 rounded-full"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1.5 }}
                        style={{ 
                          borderColor: getEventColor(event.type),
                          backgroundColor: `${getEventColor(event.type)}20`
                        }}
                      />
                    )}
                  </div>

                  {/* المحتوى */}
                  <div className="flex-1 min-w-0">
                    <div 
                      className={`
                        p-3 rounded-lg border transition-all duration-300 cursor-pointer
                        ${isSelected 
                          ? 'border-purple-500/30 bg-purple-500/5' 
                          : 'border-slate-800/30 bg-slate-900/20 hover:bg-slate-800/20'
                        }
                        ${hoveredEvent === index ? 'border-slate-700/50' : ''}
                      `}
                      onClick={() => {
                        toggleEventExpand(index);
                        handleEventSelect(event, index);
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-light text-white">
                              {event.event}
                            </span>
                            <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-800/50 text-slate-400">
                              {event.year}
                            </span>
                            <span 
                              className="text-[7px] px-1.5 py-0.5 rounded-full"
                              style={{
                                color: getEventColor(event.type),
                                backgroundColor: `${getEventColor(event.type)}20`
                              }}
                            >
                              {getEventTypeLabel(event.type)}
                            </span>
                          </div>
                          
                          {event.description && (
                            <p className="text-[9px] text-slate-400 mt-1 line-clamp-2">
                              {event.description}
                            </p>
                          )}

                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            {event.confidence !== undefined && (
                              <span className="text-[7px] text-slate-500 flex items-center gap-1">
                                <span 
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: getConfidenceColor(event.confidence) }}
                                />
                                الثقة: {getConfidenceLabel(event.confidence)}
                              </span>
                            )}
                            {event.duration && (
                              <span className="text-[7px] text-slate-500 flex items-center gap-1">
                                <IoTimeOutline className="w-3 h-3" />
                                المدة: {event.duration}
                              </span>
                            )}
                            {event.location && (
                              <span className="text-[7px] text-slate-500 flex items-center gap-1">
                                <IoLocationOutline className="w-3 h-3" />
                                {event.location}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          {event.type === 'decision' && (
                            <IoGitBranchOutline className="w-3.5 h-3.5 text-amber-400/60" />
                          )}
                          {event.type === 'change' && (
                            <IoArrowForward className="w-3.5 h-3.5 text-purple-400/60" />
                          )}
                          {event.type === 'success' && (
                            <IoCheckmarkCircle className="w-3.5 h-3.5 text-emerald-400/60" />
                          )}
                          {event.type === 'challenge' && (
                            <IoWarningOutline className="w-3.5 h-3.5 text-red-400/60" />
                          )}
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
                            {event.details && (
                              <div className="text-[9px] text-slate-400">
                                <span className="text-slate-500">التفاصيل: </span>
                                {event.details}
                              </div>
                            )}
                            {event.impact && (
                              <div className="text-[9px] text-slate-400">
                                <span className="text-slate-500">التأثير: </span>
                                {event.impact}
                              </div>
                            )}
                            {event.relatedEvents && event.relatedEvents.length > 0 && (
                              <div className="text-[9px] text-slate-400">
                                <span className="text-slate-500">أحداث مرتبطة: </span>
                                {event.relatedEvents.join('، ')}
                              </div>
                            )}
                            {event.tags && event.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {event.tags.map((tag, i) => (
                                  <span key={i} className="text-[7px] px-2 py-0.5 rounded-full bg-slate-800/30 text-slate-400">
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onNavigateToYear && event.year) {
                                  onNavigateToYear(event.year);
                                  toast.info(`الانتقال إلى ${event.year}`);
                                }
                              }}
                              className="text-[8px] text-purple-400 hover:text-purple-300 transition flex items-center gap-1"
                            >
                              <IoCalendarOutline className="w-3 h-3" />
                              الانتقال إلى {event.year}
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
            <span>المسار: {data.name}</span>
            <span>•</span>
            <span>{events.length} حدث</span>
            <span>•</span>
            <span>عدم يقين: {Math.round((data.uncertainty || 0.5) * 100)}%</span>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExport}
              className="hover:text-slate-300 transition flex items-center gap-1"
            >
              <IoDownloadOutline className="w-3 h-3" />
              تصدير
            </button>
            {onBranchSelect && (
              <button 
                onClick={() => onBranchSelect(data)}
                className="hover:text-slate-300 transition flex items-center gap-1"
              >
                <IoGitBranchOutline className="w-3 h-3" />
                اختيار الفرع
              </button>
            )}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="hover:text-slate-300 transition"
            >
              {isFullscreen ? <IoContractOutline className="w-3 h-3" /> : <IoExpandOutline className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BranchTimeline;