// frontend/src/components/possible-selves/CurrentSelfCore.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const CurrentSelfCore = () => {
  const navigate = useNavigate();

  return (
    <motion.div
      className="relative flex flex-col items-center"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* حلقة توهج */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          width: '200px',
          height: '200px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* النواة */}
      <motion.div
        className="relative z-10"
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.3 }}
      >
        <div className="w-32 h-32 rounded-full border-2 border-purple-500/30 flex items-center justify-center bg-purple-500/5 backdrop-blur-sm">
          <div className="text-center">
            <div className="text-3xl font-light text-white/80">✦</div>
            <div className="text-[10px] text-purple-400/60 mt-1 tracking-widest">
              الذات الحالية
            </div>
          </div>
        </div>
      </motion.div>

      {/* التسمية */}
      <motion.div
        className="mt-4 text-center z-10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="text-xs text-white/60 tracking-wider">
          CURRENT SELF
        </div>
        <div className="text-[9px] text-slate-500 mt-1">
          بناءً على نموذج الذات الرقمي الحالي
        </div>
        <button
          onClick={() => navigate('/temporal-dna')}
          className="mt-3 text-[9px] text-purple-400/60 hover:text-purple-400 transition border border-purple-500/20 px-4 py-1.5 rounded-full"
        >
          عرض Temporal DNA
        </button>
      </motion.div>

      {/* جسيمات */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const radius = 140;
          return (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-purple-400/20"
              style={{
                left: '50%',
                top: '50%',
                x: Math.cos(angle) * radius - 2,
                y: Math.sin(angle) * radius - 2,
              }}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          );
        })}
      </div>
    </motion.div>
  );
};

export default CurrentSelfCore;
