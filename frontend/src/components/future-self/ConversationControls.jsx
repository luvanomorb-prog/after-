// frontend/src/components/future-self/ConversationControls.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { IoGitBranchOutline, IoTimeOutline } from 'react-icons/io5';

const ConversationControls = ({ onModeChange, currentMode, onEnd }) => {
  const modes = [
    { id: 'reflect', label: 'تأمل', icon: '◈' },
    { id: 'challenge', label: 'تحدي', icon: '◆' },
    { id: 'explore', label: 'استكشاف', icon: '✦' }
  ];

  return (
    <motion.div
      className="flex-shrink-0 px-8 py-3 border-t border-slate-800/20 bg-slate-900/10 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.8 }}
    >
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <div className="flex gap-2">
          {modes.map(mode => (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`
                text-[9px] px-3 py-1.5 rounded-full transition-all duration-300
                ${currentMode === mode.id
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : 'bg-slate-800/30 text-slate-500 hover:text-slate-300 hover:bg-slate-700/30'
                }
              `}
            >
              {mode.icon} {mode.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            className="text-[9px] text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
          >
            <IoGitBranchOutline className="w-3 h-3" />
            ماذا لو
          </button>
          <button
            onClick={onEnd}
            className="text-[9px] text-slate-500 hover:text-red-400 transition"
          >
            ⚡ إنهاء
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ConversationControls;