// frontend/src/pages/Return.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoArrowBack, 
  IoCheckmarkCircle, 
  IoTimeOutline, 
  IoHomeOutline,
  IoRefreshOutline,
  IoHeartOutline,
  IoBulbOutline,
  IoRocketOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';

const Return = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [steps, setSteps] = useState([]);
  const [reflections, setReflections] = useState([]);
  const [isReturning, setIsReturning] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    const state = location.state || {};
    const storedSteps = localStorage.getItem('return_steps');
    
    if (state.steps) {
      setSteps(state.steps);
    } else if (storedSteps) {
      try {
        setSteps(JSON.parse(storedSteps));
      } catch (e) {
        setSteps([]);
      }
    }
    
    if (state.reflections) {
      setReflections(state.reflections);
    }
    
    // تأثير التأمل بعد 1 ثانية
    setTimeout(() => setShowSteps(true), 1000);
  }, []);

  const handleReturnHome = () => {
    setIsReturning(true);
    setTimeout(() => {
      navigate('/');
    }, 800);
  };

  // أيقونات لكل خطوة
  const stepIcons = [
    IoHeartOutline,
    IoBulbOutline,
    IoRocketOutline,
    IoRefreshOutline,
    IoHomeOutline
  ];

  // نصائح تأملية
  const defaultReflections = [
    "ما رأيته ليس مستقبلك الحتمي. إنه أحد المستقبلات المحتملة.",
    "كل قرار صغير تصنعه اليوم يشكل غداً.",
    "الحاضر هو كل ما تملك. عشه بوعي.",
    "الرحلة أهم من الوجهة. استمتع بكل خطوة."
  ];

  const displayReflections = reflections.length > 0 ? reflections : defaultReflections;

  return (
    <div className="min-h-screen bg-[#070709] text-slate-100 font-sans px-4 py-8 relative overflow-hidden" dir="rtl">
      {/* خلفية */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] bg-teal-900/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-gray-800 text-white rounded-full hover:bg-gray-700 transition text-sm flex items-center gap-2 border border-gray-700"
          >
            <IoArrowBack />
            الرئيسية
          </button>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <IoTimeOutline className="text-purple-400" />
            <span>العودة إلى الحاضر</span>
          </div>
        </div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* عنوان العودة */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <IoRefreshOutline className="text-4xl text-purple-400" />
            </motion.div>
            <h1 className="text-3xl font-bold text-white mb-2">العودة إلى الحاضر</h1>
            <p className="text-slate-400">
              لقد أنهيت رحلتك إلى المستقبل. حان وقت العودة.
            </p>
          </div>

          {/* تأملات */}
          <div className="mb-8">
            <h2 className="text-sm font-medium text-slate-300 mb-4 text-center">💭 تأملات من الرحلة</h2>
            <div className="space-y-3">
              {displayReflections.map((reflection, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="p-4 bg-slate-900/30 rounded-xl border border-slate-800/50 text-center"
                >
                  <p className="text-slate-300 text-sm italic">“{reflection}”</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* الخطوات الثلاث */}
          <AnimatePresence>
            {showSteps && steps.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <h2 className="text-sm font-medium text-slate-300 mb-4 text-center">📝 خطواتك للعودة</h2>
                <div className="space-y-4">
                  {steps.map((step, index) => {
                    const Icon = stepIcons[index % stepIcons.length];
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.15 }}
                        className="p-5 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-xl border border-purple-500/20"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-purple-400 font-bold">{index + 1}</span>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-white font-medium text-sm">{step.title}</h3>
                            <p className="text-slate-400 text-sm mt-1">{step.description}</p>
                            <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                              <IoCheckmarkCircle className="w-4 h-4" />
                              <span>{step.action}</span>
                            </div>
                          </div>
                          <div className="text-2xl text-purple-400/30">
                            <Icon />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* رسالة الختام */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="text-center p-6 bg-slate-900/20 rounded-2xl border border-slate-800/50 mb-8"
          >
            <p className="text-slate-400 text-sm leading-relaxed">
              “ما رأيته ليس مستقبلك. إنه أحد المستقبلات التي يمكن أن تنتجها قراراتك.”
            </p>
            <p className="text-slate-500 text-xs mt-2 font-mono">
              — AFTER
            </p>
          </motion.div>

          {/* زر العودة */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8 }}
            className="text-center"
          >
            <button
              onClick={handleReturnHome}
              disabled={isReturning}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full hover:from-purple-500 hover:to-indigo-500 transition-all duration-300 flex items-center gap-3 mx-auto shadow-[0_0_30px_rgba(147,51,234,0.3)] hover:shadow-[0_0_40px_rgba(147,51,234,0.5)] disabled:opacity-50"
            >
              {isReturning ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جارٍ العودة...</span>
                </>
              ) : (
                <>
                  <IoHomeOutline className="w-5 h-5" />
                  <span>العودة إلى الرئيسية</span>
                </>
              )}
            </button>
          </motion.div>
        </motion.div>

      </div>
    </div>
  );
};

export default Return;