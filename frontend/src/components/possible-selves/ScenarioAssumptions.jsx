// frontend/src/components/possible-selves/ScenarioAssumptions.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { IoPencilOutline } from 'react-icons/io5';

const ScenarioAssumptions = ({ assumptions }) => {
  const [editing, setEditing] = useState(null);

  return (
    <div className="space-y-4">
      <div className="text-[10px] text-slate-500">الافتراضات</div>
      {assumptions.map((assumption, idx) => (
        <motion.div
          key={idx}
          className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/30 flex items-start gap-3"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.05 }}
        >
          <div className="mt-1">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400/50" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-300">{assumption}</p>
          </div>
          <button
            onClick={() => setEditing(editing === idx ? null : idx)}
            className="text-[9px] text-slate-500 hover:text-slate-300 transition"
          >
            <IoPencilOutline className="w-3 h-3" />
          </button>
        </motion.div>
      ))}

      <div className="mt-4 p-3 rounded-lg bg-slate-900/20 border border-slate-800/30 border-dashed">
        <button className="text-[9px] text-slate-400 hover:text-slate-300 transition">
          + إضافة افتراض جديد
        </button>
      </div>
    </div>
  );
};

export default ScenarioAssumptions;