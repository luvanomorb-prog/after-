// frontend/src/components/possible-selves/PossibleSelfMirror.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { IoEnterOutline, IoInformationCircleOutline } from 'react-icons/io5';

const PossibleSelfMirror = ({ self, position, onSelect, onHover, isSelected, isHovering }) => {
  const [localHover, setLocalHover] = useState(false);

  const handleMouseEnter = () => {
    setLocalHover(true);
    onHover();
  };

  const handleMouseLeave = () => {
    setLocalHover(false);
  };

  const getUncertaintyColor = (level) => {
    if (level < 0.3) return '#34d399';
    if (level < 0.6) return '#fbbf24';
    return '#f87171';
  };

  const getUncertaintyLabel = (level) => {
    if (level < 0.3) return 'منخفضة';
    if (level < 0.6) return 'متوسطة';
    return 'عالية';
  };

  return (
    <motion.div
      className="absolute cursor-pointer"
      style={{
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        x: position.x,
        y: position.y,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: isSelected ? 1.1 : 1, 
        opacity: 1,
        transition: { 
          duration: 0.8,
          ease: [0.23, 1, 0.32, 1],
          delay: Math.random() * 0.5,
        }
      }}
      whileHover={{ scale: 1.05 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect()}
    >
      {/* تأثير المرآة */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          width: '180px',
          height: '180px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(circle, ${localHover ? 'rgba(124,58,237,0.1)' : 'rgba(124,58,237,0.03)'} 0%, transparent 70%)`,
          border: `1px solid ${localHover ? 'rgba(124,58,237,0.3)' : 'rgba(124,58,237,0.1)'}`,
        }}
        animate={{
          scale: localHover ? 1.1 : 1,
          opacity: localHover ? 0.8 : 0.5,
        }}
        transition={{ duration: 0.5 }}
      />

      {/* العاكس */}
      <div className="relative z-10 flex flex-col items-center">
        {/* أيقونة الذات */}
        <div className={`
          w-24 h-24 rounded-full flex items-center justify-center
          border-2 transition-all duration-300
          ${isSelected 
            ? 'border-purple-400 bg-purple-500/10' 
            : localHover 
              ? 'border-purple-400/50 bg-purple-500/5' 
              : 'border-slate-700/50 bg-slate-800/20'
          }
          backdrop-blur-sm
        `}>
          <span className="text-3xl opacity-60">
            {self.scenarioType === 'CAREER_FOCUSED' && '✦'}
            {self.scenarioType === 'EXPLORATION' && '◈'}
            {self.scenarioType === 'STABLE_PATH' && '◉'}
            {self.scenarioType === 'RISK_TAKER' && '◆'}
            {self.scenarioType === 'UNEXPECTED' && '◑'}
          </span>
        </div>

        {/* التسمية */}
        <div className="mt-3 text-center">
          <div className="text-sm text-white/80 font-light tracking-wide">
            {self.name}
          </div>
          <div className="text-[9px] text-slate-500 mt-1">
            {self.targetYear}
          </div>
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className="flex items-center gap-1">
              <div 
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: getUncertaintyColor(self.uncertaintyLevel || 0.5) }}
              />
              <span className="text-[8px] text-slate-500">
                {getUncertaintyLabel(self.uncertaintyLevel || 0.5)}
              </span>
            </div>
          </div>
        </div>

        {/* إجراءات سريعة - تظهر عند التمرير */}
        {localHover && (
          <motion.div
            className="absolute -bottom-12 flex gap-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="text-[9px] px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition border border-purple-500/20"
            >
              <IoEnterOutline className="inline w-3 h-3 ml-1" />
              دخول
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                // عرض التفاصيل
              }}
              className="text-[9px] px-2 py-1 rounded-full bg-slate-800/50 text-slate-400 hover:bg-slate-700/50 transition"
            >
              <IoInformationCircleOutline className="w-3 h-3" />
            </button>
          </motion.div>
        )}
      </div>

      {/* خط الاتصال بالذات الحالية - يظهر عند التمرير */}
      {localHover && (
        <svg className="absolute inset-0 pointer-events-none">
          <motion.line
            x1="50%"
            y1="50%"
            x2="0%"
            y2="0%"
            stroke="rgba(124,58,237,0.1)"
            strokeWidth="1"
            strokeDasharray="4 4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          />
        </svg>
      )}
    </motion.div>
  );
};

export default PossibleSelfMirror;