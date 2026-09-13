// frontend/src/components/future-self/ReturnToNow.jsx
import React from 'react';
import { motion } from 'framer-motion';

const ReturnToNow = ({ onReturn, onCancel }) => {
  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center z-40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <div className="text-center space-y-8 max-w-2xl px-6">
        <motion.div
          className="text-2xl font-light text-white/70 tracking-widest"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          تنتهي المحاكاة هنا.
        </motion.div>

        <motion.div
          className="text-lg font-light text-slate-400/60 tracking-wide"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          ما رأيته لم يكن مستقبلك.
          <br />
          كان مساراً واحداً ممكناً.
        </motion.div>

        <motion.div
          className="flex items-center justify-center gap-4 pt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <button
            onClick={onReturn}
            className="px-8 py-3 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition border border-purple-500/20 text-sm"
          >
            العودة إلى الحاضر
          </button>
          <button
            onClick={onCancel}
            className="px-8 py-3 rounded-full bg-slate-800/30 text-slate-400 hover:bg-slate-700/30 transition text-sm"
          >
            البقاء في المحاكاة
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ReturnToNow;