// frontend/src/components/temporal-dna/TemporalMutation.jsx
import React from 'react';
import { motion } from 'framer-motion';

const TemporalMutation = ({ mutation, year, onExplore }) => {
  const getMutationIcon = (type) => {
    const icons = {
      'CAREER_CHANGE': '💼',
      'RELATIONSHIP': '❤️',
      'MIGRATION': '🌍',
      'LOSS': '🌙',
      'DISCOVERY': '✨',
      'SUCCESS': '🌟',
      'FAILURE': '🌊',
      'NEW_RESPONSIBILITY': '🌱',
    };
    return icons[type] || '◆';
  };

  const getMutationColor = (type) => {
    const colors = {
      'CAREER_CHANGE': '#60a5fa',
      'RELATIONSHIP': '#ec4899',
      'MIGRATION': '#f59e0b',
      'LOSS': '#6b7280',
      'DISCOVERY': '#8b5cf6',
      'SUCCESS': '#34d399',
      'FAILURE': '#f87171',
      'NEW_RESPONSIBILITY': '#10b981',
    };
    return colors[type] || '#6b7280';
  };

  const isActive = mutation.year <= year;
  const isFuture = mutation.year > year;
  const isSimulated = mutation.reality === 'simulated' || mutation.source === 'simulation';

  return (
    <motion.div
      className={`
        relative p-4 rounded-lg border transition-all duration-300
        ${isActive 
          ? 'bg-slate-900/40 border-slate-700/50' 
          : 'bg-slate-900/20 border-slate-800/30 opacity-50'
        }
        ${isFuture ? 'border-dashed' : ''}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-start gap-3">
        <div className="text-2xl">{getMutationIcon(mutation.type)}</div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm text-white font-light">{mutation.description}</h4>
            {isActive && (
              <span className="text-[8px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/20">
                نشط
              </span>
            )}
            {isFuture && (
              <span className="text-[8px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/20">
                مستقبلي
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {mutation.affectedDimensions.map((dim, idx) => (
              <span
                key={idx}
                className="text-[8px] px-2 py-0.5 rounded-full bg-slate-800/50 text-slate-400"
              >
                {dim}
              </span>
            ))}
          </div>
          <div className="text-[9px] text-slate-500 mt-2">
            السنة: {mutation.year} • {isSimulated ? 'محاكاة' : 'فعلي'}
          </div>
        </div>
        <button
          onClick={() => onExplore && onExplore(mutation)}
          className="text-[10px] px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 transition border border-purple-500/20"
        >
          استكشف
        </button>
      </div>
    </motion.div>
  );
};

export default TemporalMutation;
