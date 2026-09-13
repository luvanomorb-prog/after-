// frontend/src/components/future-self/MemoryInspector.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { IoClose } from 'react-icons/io5';

const MemoryInspector = ({ memory, onClose }) => {
  const memoryTypes = [
    { key: 'inherited', label: 'الذاكرة الحقيقية', color: '#60a5fa', desc: 'معلومات من بيانات المستخدم الفعلية' },
    { key: 'simulated', label: 'ذاكرة المحاكاة', color: '#34d399', desc: 'أحداث تم إنشاؤها داخل هذا السيناريو' },
    { key: 'conversation', label: 'ذاكرة المحادثة', color: '#a78bfa', desc: 'ما تم مناقشته خلال هذه الجلسة' }
  ];

  return (
    <motion.div
      className="fixed inset-y-0 right-0 w-96 max-w-[90vw] bg-[#0a0a0e] border-l border-slate-800/50 shadow-2xl overflow-hidden z-30"
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50">
        <div>
          <h3 className="text-sm font-light text-white">🧠 الذاكرة</h3>
          <p className="text-[9px] text-slate-500">تتبع مصادر المعلومات</p>
        </div>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-800/50 transition">
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="p-6 overflow-y-auto h-[calc(100%-60px)] space-y-6">
        {memoryTypes.map(type => {
          const items = memory[type.key] || [];
          return (
            <div key={type.key}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ background: type.color }} />
                <span className="text-[10px] text-slate-300">{type.label}</span>
                <span className="text-[8px] text-slate-500">({items.length})</span>
              </div>
              <div className="text-[8px] text-slate-500 mb-2">{type.desc}</div>
              {items.length > 0 ? (
                <div className="space-y-1">
                  {items.map((item, idx) => (
                    <div key={idx} className="text-[9px] text-slate-400 p-2 bg-slate-900/30 rounded border border-slate-800/30">
                      {typeof item === 'string' ? item : item.text || JSON.stringify(item)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[8px] text-slate-500 italic">لا توجد ذكريات من هذا النوع</div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default MemoryInspector;