// frontend/src/components/temporal-dna/TemporalSourceBadge.jsx
import React from 'react';

const TemporalSourceBadge = ({ source }) => {
  const getSourceConfig = (src) => {
    const configs = {
      'USER_PROVIDED': {
        label: 'مقدم من المستخدم',
        color: '#a78bfa',
        bg: 'bg-purple-500/10',
        border: 'border-purple-500/20',
      },
      'INFERRED': {
        label: 'مستنتج',
        color: '#60a5fa',
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/20',
      },
      'ASSUMPTION': {
        label: 'افتراض',
        color: '#fbbf24',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/20',
      },
      'SIMULATION': {
        label: 'محاكاة',
        color: '#34d399',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
      },
    };
    return configs[src] || configs['ASSUMPTION'];
  };

  const config = getSourceConfig(source);

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] ${config.bg} ${config.border} border`}>
      <div className="w-1.5 h-1.5 rounded-full" style={{ background: config.color }} />
      <span style={{ color: config.color }}>{config.label}</span>
    </div>
  );
};

export default TemporalSourceBadge;