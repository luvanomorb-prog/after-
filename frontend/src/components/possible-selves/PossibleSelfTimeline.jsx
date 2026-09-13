// frontend/src/components/possible-selves/PossibleSelfTimeline.jsx
import React from 'react';
import { motion } from 'framer-motion';

const PossibleSelfTimeline = ({ events }) => {
  const getEventIcon = (type) => {
    switch(type) {
      case 'START': return '◈';
      case 'DECISION': return '◆';
      case 'CHANGE': return '◉';
      case 'ESTABLISHED': return '●';
      default: return '•';
    }
  };

  const getEventColor = (type) => {
    switch(type) {
      case 'START': return '#60a5fa';
      case 'DECISION': return '#fbbf24';
      case 'CHANGE': return '#a78bfa';
      case 'ESTABLISHED': return '#34d399';
      default: return '#6b7280';
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-[10px] text-slate-500">الخط الزمني للسيناريو</div>
      
      <div className="relative">
        {/* الخط العمودي */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-800/50" />
        
        {events.map((event, idx) => (
          <motion.div
            key={idx}
            className="relative flex items-start gap-4 mb-6 last:mb-0"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            {/* النقطة */}
            <div 
              className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2"
              style={{ 
                borderColor: getEventColor(event.type),
                background: `${getEventColor(event.type)}15`
              }}
            >
              <span className="text-xs" style={{ color: getEventColor(event.type) }}>
                {getEventIcon(event.type)}
              </span>
            </div>
            
            {/* المحتوى */}
            <div className="flex-1 pt-1">
              <div className="flex items-center gap-3">
                <span className="text-sm text-white/80 font-light">{event.year}</span>
                <span 
                  className="text-[9px] px-2 py-0.5 rounded-full"
                  style={{ 
                    color: getEventColor(event.type),
                    background: `${getEventColor(event.type)}15`,
                    border: `1px solid ${getEventColor(event.type)}20`
                  }}
                >
                  محاكاة
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {event.label}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default PossibleSelfTimeline;