// frontend/src/components/future-self/ReflectionFlow.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ReflectionFlow = ({ sessionData, onComplete }) => {
  const [step, setStep] = useState(0);
  const [reflections, setReflections] = useState({
    stayed: '',
    surprised: '',
    change: '',
    actions: ['', '', '']
  });

  const questions = [
    { key: 'stayed', label: 'ما الذي بقي معك من هذه التجربة؟', placeholder: 'اكتب أفكارك...' },
    { key: 'surprised', label: 'ما الذي فاجأك؟', placeholder: 'اكتب ما فاجأك...' },
    { key: 'change', label: 'ما الذي كنت ستغيره؟', placeholder: 'اكتب ما ستغيره...' }
  ];

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      onComplete({ reflections, sessionData });
    }
  };

  const handleChange = (key, value) => {
    setReflections(prev => ({ ...prev, [key]: value }));
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center z-40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <div className="max-w-2xl w-full px-6 space-y-8">
        <div className="text-center">
          <div className="text-sm font-light text-white/60 tracking-widest">
            تأمل بعد المحاكاة
          </div>
          <div className="text-[10px] text-slate-500 mt-2">
            {step + 1} من {questions.length}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-lg font-light text-white/80">
              {questions[step].label}
            </div>
            <textarea
              value={reflections[questions[step].key]}
              onChange={(e) => handleChange(questions[step].key, e.target.value)}
              placeholder={questions[step].placeholder}
              className="w-full h-32 bg-slate-900/30 border border-slate-800/50 rounded-lg p-4 text-slate-200 placeholder-slate-500 text-sm resize-none focus:outline-none focus:border-purple-500/30 transition"
              dir="rtl"
            />
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between items-center pt-4">
          <div className="text-[8px] text-slate-500">
            {sessionData?.duration ? `المدة: ${Math.round(sessionData.duration / 60)} دقيقة` : ''}
          </div>
          <button
            onClick={handleNext}
            disabled={!reflections[questions[step].key]?.trim()}
            className={`
              px-6 py-2 rounded-full text-xs transition
              ${reflections[questions[step].key]?.trim()
                ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 border border-purple-500/20'
                : 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
              }
            `}
          >
            {step < questions.length - 1 ? 'التالي' : 'إكمال'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ReflectionFlow;