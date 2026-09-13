// frontend/src/components/future-self/SimulationWorld.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SimulationWorld = ({ world, onComplete }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 500);
    setTimeout(onComplete, 4000);
  }, []);

  const worldDescriptions = [
    'المدينة تغيرت.',
    'الشوارع أصبحت أكثر هدوءاً.',
    'عملك لم يعد في مكانه السابق.',
    'بعض الأشياء أصبحت أسهل.',
    'أخرى أصبحت أصعب.'
  ];

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5 }}
    >
      <div className="max-w-2xl text-center space-y-8 px-6">
        <AnimatePresence>
          {visible && worldDescriptions.map((text, index) => (
            <motion.div
              key={index}
              className="text-lg font-light tracking-wide text-slate-300/70"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 1.2,
                delay: index * 0.6,
                ease: [0.23, 1, 0.32, 1]
              }}
            >
              {text}
            </motion.div>
          ))}
        </AnimatePresence>

        {visible && (
          <motion.div
            className="mt-8 text-[10px] text-slate-500 tracking-widest"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3 }}
          >
            {world?.location || 'غير معروف'} · {world?.timeOfDay || '19:42'}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default SimulationWorld;