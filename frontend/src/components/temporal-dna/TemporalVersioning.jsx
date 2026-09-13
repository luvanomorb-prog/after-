// frontend/src/components/temporal-dna/TemporalVersioning.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoGitBranch, IoGitCompare, IoTimeOutline } from 'react-icons/io5';

const TemporalVersioning = ({ versions, currentVersion, onSelectVersion, onCompare }) => {
  const [selectedForCompare, setSelectedForCompare] = useState(null);

  const handleVersionClick = (version) => {
    if (selectedForCompare) {
      onCompare(selectedForCompare, version);
      setSelectedForCompare(null);
    } else {
      onSelectVersion(version);
    }
  };

  const handleCompareSelect = (version, e) => {
    e.stopPropagation();
    setSelectedForCompare(version.id === selectedForCompare ? null : version.id);
  };

  return (
    <motion.div
      className="absolute left-4 top-20 w-64 bg-slate-900/90 backdrop-blur-xl rounded-xl border border-slate-800/50 shadow-2xl p-4"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -20, opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-4">
        <IoGitBranch className="w-4 h-4 text-purple-400" />
        <h3 className="text-xs text-slate-300 font-light tracking-wide">إصدارات DNA</h3>
      </div>

      <div className="space-y-2">
        {versions.map((version, index) => {
          const isCurrent = version.id === currentVersion;
          const isSelected = version.id === selectedForCompare;

          return (
            <motion.div
              key={version.id}
              className={`
                relative p-3 rounded-lg cursor-pointer transition-all duration-300
                ${isCurrent 
                  ? 'bg-purple-500/10 border border-purple-500/30' 
                  : 'bg-slate-800/30 border border-slate-700/30 hover:bg-slate-700/30'
                }
                ${isSelected ? 'border-blue-500/50 bg-blue-500/10' : ''}
              `}
              onClick={() => handleVersionClick(version)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-light text-white">
                    {version.label}
                  </span>
                  {isCurrent && (
                    <span className="text-[8px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
                      الحالي
                    </span>
                  )}
                </div>
                <button
                  onClick={(e) => handleCompareSelect(version, e)}
                  className="text-[9px] px-2 py-1 rounded hover:bg-slate-600/30 text-slate-400 hover:text-white transition"
                >
                  <IoGitCompare className="w-3 h-3" />
                </button>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <IoTimeOutline className="w-3 h-3 text-slate-500" />
                <span className="text-[9px] text-slate-500">
                  {version.timestamp}
                </span>
              </div>

              <div className="text-[9px] text-slate-400 mt-1 line-clamp-2">
                {version.description}
              </div>

              {/* مؤشر التغييرات */}
              {version.changes && version.changes.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {version.changes.slice(0, 3).map((change, idx) => (
                    <span
                      key={idx}
                      className="text-[7px] px-2 py-0.5 rounded-full bg-slate-700/30 text-slate-400"
                    >
                      {change}
                    </span>
                  ))}
                  {version.changes.length > 3 && (
                    <span className="text-[7px] px-2 py-0.5 rounded-full bg-slate-700/30 text-slate-400">
                      +{version.changes.length - 3}
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* مساعد المقارنة */}
      {selectedForCompare && (
        <div className="mt-3 p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <p className="text-[9px] text-blue-400">
            اختر الإصدار الثاني للمقارنة
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default TemporalVersioning;