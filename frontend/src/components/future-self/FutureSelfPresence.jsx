// frontend/src/components/future-self/FutureSelfPresence.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const FutureSelfPresence = ({ futureSelf, onComplete }) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timings = [1000, 2000, 1500, 2000];
    let current = 0;
    
    const nextStage = () => {
      current++;
      setStage(current);
      if (current < timings.length) {
        setTimeout(nextStage, timings[current]);
      } else {
        setTimeout(onComplete, 1500);
      }
    };
    
    setTimeout(nextStage, timings[0]);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5 }}
    >
      <div className="text-center space-y-8">
        {/* ظل بعيد */}
        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: stage >= 1 ? 1 : 0, scale: stage >= 1 ? 1 : 0.8 }}
          transition={{ duration: 1.5 }}
        >
          {/* شكل ظلي */}
          <div className="w-32 h-32 mx-auto relative">
            <div className="absolute inset-0 rounded-full bg-purple-500/5 border border-purple-500/10" />
            <div className="absolute inset-4 rounded-full bg-purple-500/10 border border-purple-500/20" />
            <div className="absolute inset-8 rounded-full bg-purple-500/20 border border-purple-500/30" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-purple-500/30 animate-pulse" />
            </div>
          </div>
        </motion.div>

        {/* النص */}
        <AnimatePresence>
          {stage >= 2 && (
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              <div className="text-2xl font-light tracking-widest text-white/80">
                أنت
              </div>
              <div className="text-4xl font-light text-purple-400/60">
                العمر {futureSelf?.currentAge || 38}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {stage >= 3 && (
          <motion.div
            className="text-sm font-light tracking-wide text-slate-400/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            نسخة ممكنة منك
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default FutureSelfPresence;
