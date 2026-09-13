// frontend/src/components/temporal-dna/TemporalPanel.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoClose, IoInformationOutline, IoTimeOutline, IoGitBranchOutline } from 'react-icons/io5';
import TemporalSourceBadge from './TemporalSourceBadge';
import TemporalStatusBadge from './TemporalStatusBadge';

const TemporalPanel = ({ dimension, onClose, year }) => {
  const [showDetails, setShowDetails] = useState(false);

  // إذا لم يكن هناك بُعد، لا نعرض شيئاً
  if (!dimension) return null;

  const getValueLabel = (value) => {
    const labels = {
      'VERY_HIGH': 'مرتفع جداً',
      'HIGH': 'مرتفع',
      'MODERATE': 'متوسط',
      'LOW': 'منخفض',
      'UNCERTAIN': 'غير مؤكد',
      'UNKNOWN': 'غير معروف',
    };
    return labels[value] || value;
  };

  const getValueColor = (value) => {
    const colors = {
      'VERY_HIGH': 'text-emerald-400',
      'HIGH': 'text-blue-400',
      'MODERATE': 'text-amber-400',
      'LOW': 'text-red-400',
      'UNCERTAIN': 'text-purple-400',
      'UNKNOWN': 'text-slate-400',
    };
    return colors[value] || 'text-slate-400';
  };

  const getCategoryLabel = (category) => {
    const labels = {
      values: 'القيم',
      goals: 'الأهداف',
      habits: 'العادات',
      decisions: 'أنماط القرار',
      relationships: 'العلاقات',
      memories: 'الذاكرة',
      motivations: 'الدوافع',
      fears: 'المخاوف',
    };
    return labels[category] || category;
  };

  return (
    <motion.div
      className="fixed inset-y-0 right-0 w-[420px] max-w-[90vw] bg-[#0a0a0e] border-l border-slate-800/50 shadow-2xl overflow-hidden"
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ 
        duration: 0.4,
        ease: [0.23, 1, 0.32, 1],
      }}
    >
      {/* رأس اللوحة */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50">
        <div>
          <h2 className="text-sm font-light text-white tracking-wide">
            {dimension.name}
          </h2>
          <p className="text-[10px] text-slate-500">
            {getCategoryLabel(dimension.category)}
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-slate-800/50 transition"
        >
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* المحتوى */}
      <div className="p-6 overflow-y-auto h-[calc(100%-60px)]">
        {/* القيمة */}
        <div className="mb-6">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
            الأهمية الحالية
          </div>
          <div className={`text-2xl font-light ${getValueColor(dimension.value)}`}>
            {getValueLabel(dimension.value)}
          </div>
        </div>

        {/* المصدر والحالة */}
        <div className="flex gap-3 mb-6">
          <TemporalSourceBadge source={dimension.source} />
          <TemporalStatusBadge status={dimension.status} />
        </div>

        {/* التطور الزمني */}
        <div className="mb-6 p-4 bg-slate-900/30 rounded-lg border border-slate-800/30">
          <div className="flex items-center gap-2 mb-3">
            <IoTimeOutline className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">
              التطور الزمني
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">2026</span>
              <span className={getValueColor(dimension.value)}>
                {getValueLabel(dimension.value)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">2035</span>
              <span className="text-slate-400">
                {dimension.value === 'HIGH' ? 'مرتفع' : 'متوسط'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">2045</span>
              <span className="text-slate-400">
                {dimension.value === 'HIGH' ? 'متوسط' : 'مرتفع'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">2060</span>
              <span className="text-purple-400">غير معروف</span>
            </div>
          </div>
        </div>

        {/* الذكريات الداعمة */}
        {dimension.supportingMemories && dimension.supportingMemories.length > 0 && (
          <div className="mb-6">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-2">
              الذكريات الداعمة
            </div>
            <div className="space-y-2">
              {dimension.supportingMemories.map((memory, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-2 bg-slate-900/20 rounded border border-slate-800/20 hover:bg-slate-900/40 transition cursor-pointer"
                >
                  <div className="w-1 h-1 rounded-full bg-blue-400/50" />
                  <span className="text-xs text-slate-300">{memory}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* أزرار الإجراءات */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-800/30">
          <button className="text-[10px] px-4 py-2 rounded-full bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 transition">
            تعديل
          </button>
          <button className="text-[10px] px-4 py-2 rounded-full bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 transition">
            إزالة
          </button>
          <button className="text-[10px] px-4 py-2 rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20 transition border border-red-500/20">
            هذا غير صحيح
          </button>
        </div>

        {/* زر استكشاف المستقبل */}
        <div className="mt-4">
          <button className="w-full text-[10px] px-4 py-2 rounded-full bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 transition border border-purple-500/20">
            استكشاف هذا البعد في المستقبل
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default TemporalPanel;