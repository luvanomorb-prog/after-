// frontend/src/components/possible-selves/EnterFutureTransition.jsx

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const EnterFutureTransition = ({ self, onComplete, onCancel }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // استخدام requestAnimationFrame للحصول على أداء أفضل
    let startTime = performance.now();
    const duration = 2800; // 2.8 ثانية
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);
      
      if (newProgress < 100) {
        requestAnimationFrame(animate);
      } else {
        // عند اكتمال التقدم
        setTimeout(() => {
          onComplete();
        }, 600);
      }
    };
    
    requestAnimationFrame(animate);
    
    return () => {
      // تنظيف
    };
  }, [onComplete]);

  const steps = [
    { progress: 0, label: 'الذات الحالية', icon: '✦' },
    { progress: 25, label: 'السيناريو', icon: '◈' },
    { progress: 50, label: 'السنة', icon: '◉' },
    { progress: 75, label: 'العالم', icon: '◆' },
    { progress: 100, label: 'الذات المستقبلية', icon: '◑' }
  ];

  const getCurrentStep = () => {
    let current = steps[0];
    for (const step of steps) {
      if (progress >= step.progress) {
        current = step;
      }
    }
    return current;
  };

  const currentStep = getCurrentStep();
  const isComplete = progress >= 100;

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-[#070709] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="text-center space-y-6 max-w-2xl w-full px-6">
        {/* الأيقونة */}
        <motion.div
          className="text-5xl text-purple-400/30"
          animate={{
            scale: isComplete ? 1 : [1, 1.2, 1],
            rotate: isComplete ? 0 : [0, 10, -10, 0]
          }}
          transition={{
            duration: 1.5,
            repeat: isComplete ? 0 : Infinity
          }}
        >
          {currentStep.icon}
        </motion.div>

        {/* الخطوة الحالية */}
        <motion.div
          key={currentStep.label}
          className="text-2xl font-light text-white/80 tracking-widest"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {currentStep.label}
        </motion.div>

        {/* اسم السيناريو */}
        {progress > 20 && progress < 80 && (
          <motion.div
            className="text-xl font-light text-purple-400/60 tracking-widest"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            {self?.name || 'السيناريو'}
          </motion.div>
        )}

        {/* السنة */}
        {progress > 45 && progress < 95 && (
          <motion.div
            className="text-4xl font-light text-white/30 tracking-widest"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            {self?.targetYear || 2040}
          </motion.div>
        )}

        {/* شريط التقدم */}
        <div className="w-full max-w-xs mx-auto mt-6">
          <div className="relative">
            {/* خلفية الشريط */}
            <div className="h-1.5 bg-slate-800/50 rounded-full overflow-hidden">
              {/* شريط التقدم */}
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-400 rounded-full"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            
            {/* النسبة المئوية */}
            <div className="mt-3 flex items-center justify-between text-[8px] text-slate-500">
              <span>0%</span>
              <motion.span
                key={Math.round(progress)}
                className="text-purple-400/60 font-mono"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.2 }}
              >
                {Math.round(progress)}%
              </motion.span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* حالة التقدم */}
        <div className="text-[9px] text-slate-600">
          {isComplete ? '✓ جاهز!' : 'جاري التحضير...'}
        </div>

        {/* زر الإلغاء */}
        {!isComplete && (
          <button
            onClick={onCancel}
            className="mt-2 text-[8px] text-slate-500 hover:text-slate-300 transition"
          >
            إلغاء
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default EnterFutureTransition;