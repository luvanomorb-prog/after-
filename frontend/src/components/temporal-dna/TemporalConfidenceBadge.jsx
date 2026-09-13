// frontend/src/components/temporal-dna/TemporalConfidenceBadge.jsx
import React from 'react';

const TemporalConfidenceBadge = ({ confidence }) => {
  const getConfidenceConfig = (conf) => {
    const configs = {
      'CONFIRMED': {
        label: 'مؤكدة',
        color: '#34d399',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
        icon: '✓✓',
      },
      'SUPPORTED': {
        label: 'مدعومة',
        color: '#60a5fa',
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/20',
        icon: '✓',
      },
      'UNCERTAIN': {
        label: 'غير مؤكدة',
        color: '#fbbf24',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/20',
        icon: '?',
      },
      'UNKNOWN': {
        label: 'غير معروفة',
        color: '#6b7280',
        bg: 'bg-slate-500/10',
        border: 'border-slate-500/20',
        icon: '?',
      },
    };
    return configs[conf] || configs['UNKNOWN'];
  };

  const config = getConfidenceConfig(confidence);

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] ${config.bg} ${config.border} border`}>
      <span style={{ color: config.color }}>{config.icon}</span>
      <span style={{ color: config.color }}>{config.label}</span>
    </div>
  );
};

export default TemporalConfidenceBadge;