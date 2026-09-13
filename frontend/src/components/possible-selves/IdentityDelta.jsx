// frontend/src/components/possible-selves/IdentityDelta.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { IoArrowUp, IoArrowDown, IoAdd, IoRemove } from 'react-icons/io5';

const IdentityDelta = ({ deltas }) => {
  const getChangeIcon = (type) => {
    switch(type) {
      case 'EVOLVED': return <IoArrowUp className="w-3 h-3 text-emerald-400" />;
      case 'REDUCED': return <IoArrowDown className="w-3 h-3 text-red-400" />;
      case 'NEW': return <IoAdd className="w-3 h-3 text-blue-400" />;
      case 'UNKNOWN': return <IoRemove className="w-3 h-3 text-slate-400" />;
      default: return <IoRemove className="w-3 h-3 text-slate-400" />;
    }
  };

  const getChangeColor = (type) => {
    switch(type) {
      case 'EVOLVED': return 'text-emerald-400';
      case 'REDUCED': return 'text-red-400';
      case 'NEW': return 'text-blue-400';
      default: return 'text-slate-400';
    }
  };

  const getChangeLabel = (type) => {
    switch(type) {
      case 'EVOLVED': return 'تطور';
      case 'REDUCED': return 'انخفاض';
      case 'NEW': return 'جديد';
      case 'UNCHANGED': return 'ثابت';
      default: return 'غير معروف';
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-[10px] text-slate-500">فروقات الهوية</div>
      
      {deltas.map((delta, idx) => (
        <motion.div
          key={idx}
          className="p-4 rounded-lg bg-slate-900/30 border border-slate-800/30"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm text-white font-light">{delta.dimension}</span>
              <span className={`text-[9px] ${getChangeColor(delta.changeType)}`}>
                {getChangeLabel(delta.changeType)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {getChangeIcon(delta.changeType)}
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-2">
            <div className="text-[9px] text-slate-500">
              الحالي: <span className="text-slate-400">{delta.currentState}</span>
            </div>
            <div className="text-[9px] text-slate-500">
              السيناريو: <span className="text-slate-400">{delta.scenarioState}</span>
            </div>
          </div>
          
          {delta.reason && (
            <div className="mt-2 text-[9px] text-slate-500">
              السبب: {delta.reason}
            </div>
          )}
        </motion.div>
      ))}

      {deltas.length === 0 && (
        <div className="text-center text-slate-500 text-sm py-8">
          لا توجد فروقات مسجلة
        </div>
      )}
    </div>
  );
};

export default IdentityDelta;