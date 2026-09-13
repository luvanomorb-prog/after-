// frontend/src/components/temporal-dna/TemporalTimeline.jsx
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TemporalTimeline = ({ years, selectedYear, onChange }) => {
  const [isDragging, setIsDragging] = useState(false);
  const timelineRef = useRef(null);
  const [hoverYear, setHoverYear] = useState(null);

  // حساب موقع السنة على الشريط الزمني
  const getYearPosition = (year) => {
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    return ((year - minYear) / (maxYear - minYear)) * 100;
  };

  const getYearLabel = (year) => {
    if (year === 2026) return 'NOW';
    if (year < 2026) return `${year}`;
    return `${year}`;
  };

  const handleYearClick = (year) => {
    onChange(year);
  };

  return (
    <div className="relative w-[600px] max-w-[90vw]">
      {/* شريط الخلفية */}
      <div className="relative h-[2px] bg-slate-800/50 rounded-full">
        {/* شريط التقدم */}
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{
            background: 'linear-gradient(90deg, #7c3aed, #3b82f6, #10b981)',
            width: `${getYearPosition(selectedYear)}%`,
          }}
          animate={{ width: `${getYearPosition(selectedYear)}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      </div>

      {/* النقاط الزمنية */}
      <div className="relative mt-2 flex justify-between">
        {years.map((year) => {
          const isSelected = year === selectedYear;
          const isPast = year < 2026;
          const isFuture = year > 2026;
          
          return (
            <motion.div
              key={year}
              className="relative flex flex-col items-center cursor-pointer group"
              onClick={() => handleYearClick(year)}
              onMouseEnter={() => setHoverYear(year)}
              onMouseLeave={() => setHoverYear(null)}
            >
              {/* النقطة */}
              <motion.div
                className={`
                  w-3 h-3 rounded-full border-2 transition-all duration-300
                  ${isSelected 
                    ? 'border-purple-400 bg-purple-500 shadow-lg shadow-purple-500/30' 
                    : 'border-slate-600 bg-slate-800 hover:border-slate-400'
                  }
                  ${isPast ? 'border-blue-500/30' : ''}
                  ${isFuture ? 'border-emerald-500/30' : ''}
                `}
                animate={{
                  scale: isSelected ? 1.2 : 1,
                  y: isSelected ? -2 : 0,
                }}
                transition={{ duration: 0.3 }}
              />

              {/* التسمية */}
              <div className="mt-1.5 text-[9px] font-light tracking-wide">
                <span className={`
                  ${isSelected ? 'text-white' : 'text-slate-500'}
                  ${isPast ? 'text-blue-400/60' : ''}
                  ${isFuture ? 'text-emerald-400/60' : ''}
                `}>
                  {getYearLabel(year)}
                </span>
              </div>

              {/* مؤشر إضافي للسنة الحالية */}
              {year === 2026 && (
                <div className="absolute -top-5 text-[6px] text-purple-400/50 tracking-widest">
                  ●
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* حالة الشريط الزمني */}
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[8px] text-slate-500 tracking-wider">
        {selectedYear < 2026 && 'الماضي'}
        {selectedYear === 2026 && 'الحاضر'}
        {selectedYear > 2026 && 'المستقبل'}
      </div>

      {/* معلومات إضافية عند التمرير */}
      <AnimatePresence>
        {hoverYear && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-slate-900/90 backdrop-blur-xl rounded-full border border-slate-800/50 text-[9px] text-slate-300 whitespace-nowrap"
          >
            {hoverYear === 2026 && 'الهوية الحالية'}
            {hoverYear < 2026 && 'الهوية السابقة'}
            {hoverYear > 2026 && `هوية ${hoverYear}`}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TemporalTimeline;