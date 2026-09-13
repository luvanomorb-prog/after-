// frontend/src/components/temporal-dna/TemporalRealityToggle.jsx
import React from 'react';
import { motion } from 'framer-motion';

const TemporalRealityToggle = ({ active, onToggle }) => {
  const options = [
    { id: 'historical', label: 'الماضي', icon: '◐', color: '#a78bfa' },
    { id: 'current', label: 'الحاضر', icon: '●', color: '#60a5fa' },
    { id: 'simulated', label: 'المستقبل', icon: '◑', color: '#34d399' },
  ];

  return (
    <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/50 border border-slate-800/50">
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => onToggle(option.id)}
          className={`
            relative px-4 py-1.5 rounded-full text-[10px] transition-all duration-300
            ${active === option.id 
              ? 'text-white' 
              : 'text-slate-500 hover:text-slate-300'
            }
          `}
        >
          {active === option.id && (
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ background: `${option.color}20` }}
              layoutId="realityToggle"
              transition={{ duration: 0.3 }}
            />
          )}
          <span className="relative flex items-center gap-1.5">
            <span style={{ color: option.color }}>{option.icon}</span>
            {option.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export default TemporalRealityToggle;