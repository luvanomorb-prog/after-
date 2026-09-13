// frontend/src/components/possible-selves/ScenarioTradeoffs.jsx
import React from 'react';
import { IoAddCircle, IoRemoveCircle } from 'react-icons/io5';

const ScenarioTradeoffs = ({ gains, tradeoffs }) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
        <div className="flex items-center gap-2 mb-3">
          <IoAddCircle className="w-4 h-4 text-emerald-400/60" />
          <span className="text-[10px] text-emerald-400/60">ما يمنحه هذا المسار</span>
        </div>
        <div className="space-y-2">
          {gains.map((gain, idx) => (
            <div key={idx} className="text-[11px] text-slate-300 flex items-center gap-2">
              <span className="text-emerald-400/30">+</span>
              {gain}
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/10">
        <div className="flex items-center gap-2 mb-3">
          <IoRemoveCircle className="w-4 h-4 text-red-400/60" />
          <span className="text-[10px] text-red-400/60">ما يكلفه هذا المسار</span>
        </div>
        <div className="space-y-2">
          {tradeoffs.map((tradeoff, idx) => (
            <div key={idx} className="text-[11px] text-slate-300 flex items-center gap-2">
              <span className="text-red-400/30">−</span>
              {tradeoff}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ScenarioTradeoffs;