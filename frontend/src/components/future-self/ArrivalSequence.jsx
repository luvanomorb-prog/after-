// frontend/src/components/future-self/ArrivalSequence.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ArrivalSequence = ({ targetYear, scenarioName, onComplete }) => {
  const [step, setStep] = useState(0);
  
  const steps = [
    { text: `${targetYear}`, delay: 1000 },
    { text: 'المحاكاة نشطة', delay: 1500 },
    { text: 'الذات الممكنة', delay: 1500 },
    { text: `السيناريو: ${scenarioName}`, delay: 1500 },
    { text: 'جاري التحميل...', delay: 2000 }
  ];

  useEffect(() => {
    let currentStep = 0;
    
    const showStep = () => {
      setStep(currentStep);
      currentStep++;
      
      if (currentStep < steps.length) {
        setTimeout(showStep, steps[currentStep - 1].delay);
      } else {
        setTimeout(onComplete, 1000);
      }
    };
    
    setTimeout(showStep, 500);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <div className="text-center space-y-6">
        <AnimatePresence mode="wait">
          {step < steps.length && (
            <motion.div
              key={step}
              className="text-4xl font-light tracking-widest"
              style={{
                color: step === 0 ? '#fff' : 'rgba(255,255,255,0.6)',
                fontSize: step === 0 ? '6rem' : '2rem'
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
            >
              {steps[step].text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* مؤشر التحميل */}
        <motion.div
          className="flex justify-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 h-1 rounded-full bg-slate-600"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 0.8, 0.3]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.3
              }}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ArrivalSequence;