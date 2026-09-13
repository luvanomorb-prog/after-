// frontend/src/components/temporal-dna/TemporalChangeLog.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { 
  IoClose, 
  IoArrowUp, 
  IoArrowDown, 
  IoAdd, 
  IoRemove,
  IoTimeOutline 
} from 'react-icons/io5';

const TemporalChangeLog = ({ changeLog, onClose }) => {
  const getChangeIcon = (type) => {
    switch(type) {
      case 'increase': return <IoArrowUp className="w-3 h-3 text-emerald-400" />;
      case 'decrease': return <IoArrowDown className="w-3 h-3 text-red-400" />;
      case 'emergence': return <IoAdd className="w-3 h-3 text-blue-400" />;
      case 'disappearance': return <IoRemove className="w-3 h-3 text-slate-400" />;
      default: return <IoAdd className="w-3 h-3 text-slate-400" />;
    }
  };

  const getChangeColor = (type) => {
    switch(type) {
      case 'increase': return 'text-emerald-400';
      case 'decrease': return 'text-red-400';
      case 'emergence': return 'text-blue-400';
      case 'disappearance': return 'text-slate-400';
      default: return 'text-slate-400';
    }
  };

  const getChangeLabel = (type) => {
    switch(type) {
      case 'increase': return 'زيادة';
      case 'decrease': return 'انخفاض';
      case 'emergence': return 'ظهور جديد';
      case 'disappearance': return 'اختفاء';
      default: return 'تعديل';
    }
  };

  return (
    <motion.div
      className="fixed inset-y-0 left-0 w-[420px] max-w-[90vw] bg-[#0a0a0e] border-r border-slate-800/50 shadow-2xl overflow-hidden"
      initial={{ x: '-100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '-100%', opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50">
        <div>
          <h2 className="text-sm font-light text-white tracking-wide">سجل التغييرات</h2>
          <p className="text-[10px] text-slate-500">تطور الهوية عبر الزمن</p>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-slate-800/50 transition"
        >
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto h-[calc(100%-60px)]">
        {changeLog.length === 0 ? (
          <div className="text-center text-slate-500 text-sm mt-10">
            لا توجد تغييرات مسجلة
          </div>
        ) : (
          <div className="space-y-4">
            {changeLog.map((change, index) => (
              <motion.div
                key={change.id}
                className="relative p-4 rounded-lg bg-slate-900/30 border border-slate-800/30"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">{getChangeIcon(change.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-white font-light">
                        {change.dimensionName}
                      </span>
                      <span className={`text-[9px] ${getChangeColor(change.type)}`}>
                        {getChangeLabel(change.type)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-400">
                        {change.fromValue}
                      </span>
                      <span className="text-xs text-slate-500">→</span>
                      <span className="text-xs text-white">
                        {change.toValue}
                      </span>
                    </div>

                    <div className="text-[9px] text-slate-500 mt-2">
                      {change.reason}
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <IoTimeOutline className="w-3 h-3 text-slate-500" />
                        <span className="text-[8px] text-slate-500">
                          {change.year}
                        </span>
                      </div>
                      {change.relatedEvents && change.relatedEvents.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="text-[8px] text-slate-500">
                            الأحداث المرتبطة:
                          </span>
                          {change.relatedEvents.map((event, idx) => (
                            <span
                              key={idx}
                              className="text-[8px] px-2 py-0.5 rounded-full bg-slate-700/30 text-slate-400"
                            >
                              {event}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Summary */}
        <div className="mt-6 p-4 rounded-lg bg-slate-900/20 border border-slate-800/30">
          <div className="text-[9px] text-slate-500">ملخص التغييرات</div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-[8px] text-slate-400">
                {changeLog.filter(c => c.type === 'increase').length} زيادة
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <span className="text-[8px] text-slate-400">
                {changeLog.filter(c => c.type === 'decrease').length} انخفاض
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400" />
              <span className="text-[8px] text-slate-400">
                {changeLog.filter(c => c.type === 'emergence').length} ظهور جديد
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-slate-400" />
              <span className="text-[8px] text-slate-400">
                {changeLog.filter(c => c.type === 'disappearance').length} اختفاء
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TemporalChangeLog;