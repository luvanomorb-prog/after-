// frontend/src/components/temporal-dna/TemporalEvidenceGraph.jsx

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { IoClose, IoCheckmarkCircle } from 'react-icons/io5';
import { getEvidenceNetwork } from '../../lib/temporal-dna/engine';

const TemporalEvidenceGraph = ({ dnaData, onClose, onDimensionClick }) => {
  const [selectedDimensionId, setSelectedDimensionId] = useState(null);

  // ✅ التحقق من وجود dnaData
  if (!dnaData) {
    return (
      <div className="fixed inset-y-0 left-0 w-[420px] max-w-[90vw] bg-[#0a0a0e] border-r border-slate-800/50 shadow-2xl overflow-hidden p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-light text-white">شبكة الأدلة</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-800/50 transition">
            <IoClose className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <div className="text-center text-slate-500 py-12">
          <p>لا توجد بيانات لعرضها</p>
        </div>
      </div>
    );
  }

  const dimensions = dnaData.dimensions || [];
  const evidences = dnaData.evidences || [];
  const connections = dnaData.evidenceConnections || [];

  // ✅ التحقق من وجود بيانات
  if (dimensions.length === 0) {
    return (
      <div className="fixed inset-y-0 left-0 w-[420px] max-w-[90vw] bg-[#0a0a0e] border-r border-slate-800/50 shadow-2xl overflow-hidden p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-light text-white">شبكة الأدلة</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-800/50 transition">
            <IoClose className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <div className="text-center text-slate-500 py-12">
          <p>لا توجد أبعاد لعرضها</p>
          <p className="text-[10px] mt-2 text-slate-600">حاول تحميل Temporal DNA أولاً</p>
        </div>
      </div>
    );
  }

  const getEvidenceForDimension = (dimensionId) => {
    try {
      return getEvidenceNetwork(dimensionId, evidences, connections);
    } catch (error) {
      console.error('Error getting evidence network:', error);
      return [];
    }
  };

  const handleDimensionSelect = (dimensionId) => {
    setSelectedDimensionId(dimensionId === selectedDimensionId ? null : dimensionId);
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
          <h2 className="text-sm font-light text-white tracking-wide">شبكة الأدلة</h2>
          <p className="text-[10px] text-slate-500">ارتباط الأبعاد بالذكريات والقرارات</p>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-slate-800/50 transition"
        >
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto h-[calc(100%-60px)] space-y-6">
        <div>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-3">
            الأبعاد ({dimensions.length})
          </div>
          <div className="space-y-2">
            {dimensions.map((dim) => {
              const evidenceList = getEvidenceForDimension(dim.id);
              const isSelected = selectedDimensionId === dim.id;
              const evidenceCount = evidenceList.length;

              return (
                <motion.div
                  key={dim.id || Math.random()}
                  className={`
                    p-3 rounded-lg border transition-all duration-300 cursor-pointer
                    ${isSelected 
                      ? 'bg-blue-500/10 border-blue-500/30' 
                      : 'bg-slate-900/30 border-slate-800/30 hover:bg-slate-800/30'
                    }
                  `}
                  onClick={() => handleDimensionSelect(dim.id)}
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-white font-light">{dim.name || 'غير معروف'}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-700/30 text-slate-400">
                        {dim.category || 'عام'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-slate-500">
                        {evidenceCount} دليل
                      </span>
                      {evidenceCount > 0 && (
                        <IoCheckmarkCircle className="w-3 h-3 text-emerald-400" />
                      )}
                    </div>
                  </div>

                  {isSelected && evidenceList.length > 0 && (
                    <motion.div
                      className="mt-3 space-y-2 pt-3 border-t border-slate-800/30"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {evidenceList.map((evidence, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-2 rounded bg-slate-800/20"
                        >
                          <div className="w-1 h-1 rounded-full bg-blue-400/50 mt-2" />
                          <div className="flex-1">
                            <div className="text-xs text-slate-300">
                              {evidence.description || 'وصف غير متوفر'}
                            </div>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <span className="text-[8px] px-2 py-0.5 rounded-full bg-slate-700/30 text-slate-400">
                                {evidence.type || 'عام'}
                              </span>
                              {evidence.year && (
                                <span className="text-[8px] text-slate-500">
                                  {evidence.year}
                                </span>
                              )}
                              <span className="text-[8px] text-slate-400">
                                {evidence.relationship || 'مرتبط'}
                              </span>
                              {evidence.strength && (
                                <span className="text-[8px] text-emerald-400">
                                  {Math.round(evidence.strength * 100)}%
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {isSelected && evidenceList.length === 0 && (
                    <div className="mt-3 text-[9px] text-slate-500">
                      لا توجد أدلة مرتبطة بهذا البعد
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/30">
          <div className="text-[9px] text-slate-500 mb-2">أنواع الأدلة</div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400" />
              <span className="text-[8px] text-slate-400">ذاكرة</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-400" />
              <span className="text-[8px] text-slate-400">قرار</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-[8px] text-slate-400">تصريح</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-[8px] text-slate-400">ملاحظة</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TemporalEvidenceGraph;