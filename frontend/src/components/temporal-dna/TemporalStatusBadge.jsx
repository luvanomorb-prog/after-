// frontend/src/components/temporal-dna/TemporalStatusBadge.jsx
import React from 'react';

const TemporalStatusBadge = ({ status }) => {
  const getStatusConfig = (stat) => {
    const configs = {
      'FACT': {
        label: 'حقيقة',
        color: '#34d399',
        icon: '✓',
      },
      'BELIEF': {
        label: 'اعتقاد',
        color: '#60a5fa',
        icon: '◈',
      },
      'DESIRE': {
        label: 'رغبة',
        color: '#fbbf24',
        icon: '✦',
      },
      'FEAR': {
        label: 'خوف',
        color: '#f87171',
        icon: '◒',
      },
      'INFERENCE': {
        label: 'استنتاج',
        color: '#a78bfa',
        icon: '◐',
      },
      'ASSUMPTION': {
        label: 'افتراض',
        color: '#94a3b8',
        icon: '◉',
      },
      'SIMULATION': {
        label: 'محاكاة',
        color: '#34d399',
        icon: '◑',
      },
      'UNKNOWN': {
        label: 'غير معروف',
        color: '#6b7280',
        icon: '?',
      },
    };
    return configs[stat] || configs['UNKNOWN'];
  };

  const config = getStatusConfig(status);

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/30 border border-slate-700/30 text-[9px]`}>
      <span style={{ color: config.color }}>{config.icon}</span>
      <span style={{ color: config.color }}>{config.label}</span>
    </div>
  );
};

export default TemporalStatusBadge;