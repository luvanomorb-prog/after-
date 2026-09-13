// frontend/src/components/temporal-dna/TemporalScenarioFingerprint.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { IoClose } from 'react-icons/io5';

const TemporalScenarioFingerprint = ({ 
  fingerprints, 
  selectedScenario, 
  onSelectScenario, 
  onClose 
}) => {
  const scenarios = fingerprints || [];

  return (
    <motion.div
      className="fixed inset-y-0 right-0 w-[420px] max-w-[90vw] bg-[#0a0a0e] border-l border-slate-800/50 shadow-2xl overflow-hidden"
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50">
        <div>
          <h2 className="text-sm font-light text-white tracking-wide">بصمة السيناريو</h2>
          <p className="text-[10px] text-slate-500">مقارنة الهوية داخل السيناريوهات المختلفة</p>
        </div>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-800/50 transition">
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="p-6 overflow-y-auto h-[calc(100%-60px)] space-y-6">
        {scenarios.map((scenario) => (
          <div key={scenario.scenarioId} className="p-4 rounded-lg bg-slate-900/30 border border-slate-800/30">
            <div className="text-[10px] text-slate-500 mb-4">
              {scenario.scenarioName} - {scenario.year}
            </div>
            <div className="space-y-3">
              {scenario.dimensions?.map((dim) => (
                <div key={dim.name} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-300">{dim.name}</span>
                    <span className="text-[10px] text-slate-400">{dim.intensity}/10</span>
                  </div>
                  <div className="relative h-1.5 bg-slate-800/50 rounded-full overflow-hidden">
                    <motion.div
                      className="absolute left-0 top-0 h-full rounded-full"
                      style={{ 
                        background: dim.color || '#a78bfa',
                        width: '0%',
                      }}
                      animate={{ width: `${(dim.intensity / 10) * 100}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="text-[9px] text-slate-500 text-center">
          مقارنة داخل السيناريو فقط · ليست درجات نفسية
        </div>
      </div>
    </motion.div>
  );
};

export default TemporalScenarioFingerprint;