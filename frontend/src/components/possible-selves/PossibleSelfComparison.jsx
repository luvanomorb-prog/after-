// frontend/src/components/possible-selves/PossibleSelfComparison.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { IoClose } from 'react-icons/io5';
import { comparePossibleSelves } from '../../lib/possible-selves/engine';

const PossibleSelfComparison = ({ scenarioIds, onClose, onSelect }) => {
  const comparison = comparePossibleSelves(scenarioIds);

  if (!comparison || comparison.scenarios.length === 0) {
    return (
      <div className="text-center text-slate-500 py-12">
        لا توجد سيناريوهات للمقارنة
      </div>
    );
  }

  return (
    <motion.div
      className="w-full max-w-4xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-light text-white tracking-wide">مقارنة السيناريوهات</h2>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-slate-800/50 transition"
        >
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800/50">
              <th className="text-right py-3 px-4 text-[10px] text-slate-500 font-light">
                البعد
              </th>
              {comparison.scenarios.map(scenario => (
                <th key={scenario.id} className="text-center py-3 px-4 text-[10px] text-slate-300 font-light">
                  {scenario.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.comparison.map((dim, idx) => (
              <motion.tr
                key={dim.name}
                className="border-b border-slate-800/30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <td className="py-3 px-4 text-[11px] text-slate-400">
                  {dim.name}
                </td>
                {comparison.scenarios.map(scenario => {
                  const value = dim.values[scenario.id] || 0;
                  const maxValue = Math.max(...Object.values(dim.values));
                  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
                  
                  return (
                    <td key={scenario.id} className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{ 
                              width: `${percentage}%`,
                              background: `hsl(${250 - percentage * 0.8}, 70%, 60%)`
                            }}
                          />
                        </div>
                        <span className="text-[9px] text-slate-400">
                          {value}/10
                        </span>
                      </div>
                    </td>
                  );
                })}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 text-[9px] text-slate-500 text-center">
        مقارنة داخل السيناريوهات فقط · ليست درجات نفسية
      </div>
    </motion.div>
  );
};

export default PossibleSelfComparison;