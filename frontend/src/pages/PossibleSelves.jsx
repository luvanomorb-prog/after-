// frontend/src/pages/PossibleSelves.jsx

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  IoArrowBack, 
  IoGitBranchOutline, 
  IoGitCompareOutline,  // ✅ التصحيح النهائي: IoGitCompareOutline
  IoTimeOutline,
  IoInformationCircleOutline,
  IoClose,
  IoEnterOutline,
  IoFingerPrintOutline,
  IoChevronDown,
  IoChevronUp
} from 'react-icons/io5';
import toast from 'react-hot-toast';

import CurrentSelfCore from '../components/possible-selves/CurrentSelfCore';
import PossibleSelfMirror from '../components/possible-selves/PossibleSelfMirror';
import PossibleSelfDetails from '../components/possible-selves/PossibleSelfDetails';
import PossibleSelfComparison from '../components/possible-selves/PossibleSelfComparison';
import EnterFutureTransition from '../components/possible-selves/EnterFutureTransition';

import { temporalAPI } from '../services/api';

const PossibleSelves = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [possibleSelves, setPossibleSelves] = useState([]);
  const [selectedSelf, setSelectedSelf] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  const [showEnterTransition, setShowEnterTransition] = useState(false);
  const [targetYear, setTargetYear] = useState(2040);
  const [isIntro, setIsIntro] = useState(true);

  const years = [2030, 2040, 2050, 2075, 2100];

  useEffect(() => {
    loadPossibleSelves();
    
    // إخفاء المقدمة بعد 3 ثوان
    setTimeout(() => setIsIntro(false), 3000);
  }, []);

  const loadPossibleSelves = async (year = targetYear) => {
    setIsLoading(true);
    try {
      const digitalSelfId = localStorage.getItem('digital_self_id');
      if (!digitalSelfId) throw new Error('Digital self is required before exploring possible selves');
      const scenarios = await temporalAPI.scenarios(digitalSelfId, year);
      setPossibleSelves(scenarios.map((scenario) => ({
        ...scenario,
        targetYear: year,
        scenarioType: scenario.type.toUpperCase(),
        uncertaintyLevel: scenario.outcomes.state === 'UNCERTAIN' ? 0.7 : 0.5,
        dominantValues: scenario.identityDelta.map((item) => item.dimension),
        goals: scenario.identityDelta.map((item) => item.dimension),
        gains: [],
        unknowns: scenario.unknownVariables,
        fingerprint: { dimensions: scenario.identityDelta.map((item, index) => ({ name: item.dimension, intensity: 5, color: ['#60a5fa', '#a78bfa', '#34d399'][index % 3] })) },
        sourceVersion: 'derived-from-real-memory',
      })));
    } catch (error) {
      console.error('Error loading possible selves:', error);
      toast.error('حدث خطأ في تحميل الذوات الممكنة');
    } finally {
      setIsLoading(false);
    }
  };

  const handleYearChange = (year) => {
    setTargetYear(year);
    loadPossibleSelves(year);
  };

  const handleSelfSelect = (self) => {
    setSelectedSelf(self);
    setShowDetails(true);
  };

  const handleSelfHover = (selfId) => {
    // تأثير المرآة - تحديث الذات الحالية
  };

  const handleComparisonToggle = () => {
    setShowComparison(!showComparison);
    if (!showComparison) {
      setSelectedForComparison(possibleSelves.slice(0, 3).map(s => s.id));
    } else {
      setSelectedForComparison([]);
    }
  };

  const handleEnterFuture = (self) => {
    setSelectedSelf(self);
    setShowEnterTransition(true);
  };

  const handleTransitionComplete = () => {
    setShowEnterTransition(false);
    localStorage.setItem('after_selected_scenario', JSON.stringify({
      id: selectedSelf.id,
      type: selectedSelf.type,
      targetYear: selectedSelf.targetYear,
      origin: 'SIMULATION',
    }));
    navigate('/future');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">جاري تحميل الذوات الممكنة...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-slate-100 font-sans overflow-hidden" dir="rtl">
      {/* خلفية */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-900/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 left-1/4 w-[500px] h-[500px] bg-blue-900/5 rounded-full blur-[150px]" />
      </div>

      {/* مقدمة */}
      <AnimatePresence>
        {isIntro && (
          <motion.div
            className="fixed inset-0 z-50 bg-[#070709] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
          >
            <div className="text-center space-y-8">
              <motion.div
                className="text-2xl font-light text-white/80 tracking-widest"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.5, delay: 0.5 }}
              >
                ليس هناك نسخة واحدة فقط منك في المستقبل.
              </motion.div>
              <motion.div
                className="text-4xl font-light text-white/40 tracking-widest"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.5, delay: 1.5 }}
              >
                هناك احتمالات.
              </motion.div>
              <motion.div
                className="w-12 h-12 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mt-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 2 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 h-screen flex flex-col">
        
        {/* Header */}
        <header className="flex-shrink-0 px-6 py-4 border-b border-slate-800/50 backdrop-blur-sm bg-[#070709]/80">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/temporal-dna')}
                className="p-2 rounded-full hover:bg-slate-800/50 transition"
              >
                <IoArrowBack className="w-5 h-5 text-slate-400" />
              </button>
              <div>
                <h1 className="text-xl font-light text-white tracking-tight">
                  مرآة الذوات الممكنة
                </h1>
                <p className="text-xs text-slate-500">
                  استكشف مسارات مختلفة لهويتك في المستقبل
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* اختيار السنة */}
              <div className="flex items-center gap-2">
                <IoTimeOutline className="w-4 h-4 text-slate-500" />
                {years.map(year => (
                  <button
                    key={year}
                    onClick={() => handleYearChange(year)}
                    className={`px-3 py-1 rounded-full text-[10px] transition ${
                      targetYear === year
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
              
              <button
                onClick={handleComparisonToggle}
                className={`px-3 py-1.5 rounded-full text-[10px] transition flex items-center gap-1 ${
                  showComparison 
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'
                }`}
              >
                <IoGitCompareOutline className="w-3 h-3" />  {/* ✅ تم التصحيح */}
                مقارنة
              </button>
            </div>
          </div>
        </header>

        {/* Reality Toggle */}
        <div className="flex-shrink-0 px-6 py-2 border-b border-slate-800/30 bg-slate-900/20">
          {/* يمكن إضافة TemporalRealityToggle هنا إذا لزم الأمر */}
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden relative">
          
          {!showComparison ? (
            <>
              {/* الذات الحالية */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                <CurrentSelfCore />
              </div>

              {/* الذوات الممكنة */}
              <div className="absolute inset-0">
                {possibleSelves.map((self, index) => {
                  const angle = (index / possibleSelves.length) * Math.PI * 2 - Math.PI / 2;
                  const radius = Math.min(window.innerWidth, window.innerHeight) * 0.35;
                  
                  const x = Math.cos(angle) * radius;
                  const y = Math.sin(angle) * radius;

                  return (
                    <PossibleSelfMirror
                      key={self.id}
                      self={self}
                      position={{ x, y }}
                      onSelect={() => handleSelfSelect(self)}
                      onHover={() => handleSelfHover(self.id)}
                      isSelected={selectedSelf?.id === self.id}
                      isHovering={false}
                    />
                  );
                })}
              </div>
            </>
          ) : (
            <div className="h-full overflow-y-auto p-8">
              <PossibleSelfComparison
                scenarioIds={selectedForComparison}
                onClose={() => setShowComparison(false)}
                onSelect={(self) => handleSelfSelect(self)}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex-shrink-0 px-6 py-3 border-t border-slate-800/50 bg-[#070709]/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] text-slate-600">
            <div className="flex items-center gap-4">
              <span>PRIVATE SIMULATION</span>
              <span>•</span>
              <span>Based on Temporal DNA v1.1</span>
            </div>
            <div className="flex items-center gap-4">
              <button className="hover:text-slate-400 transition">EXPORT</button>
              <button className="hover:text-slate-400 transition">EDIT</button>
              <button className="hover:text-slate-400 transition">DELETE</button>
            </div>
          </div>
        </footer>
      </div>

      {/* التفاصيل */}
      <AnimatePresence>
        {showDetails && selectedSelf && (
          <PossibleSelfDetails
            self={selectedSelf}
            onClose={() => setShowDetails(false)}
            onEnter={() => handleEnterFuture(selectedSelf)}
          />
        )}
      </AnimatePresence>

      {/* انتقال الدخول */}
      <AnimatePresence>
        {showEnterTransition && selectedSelf && (
          <EnterFutureTransition
            self={selectedSelf}
            onComplete={handleTransitionComplete}
            onCancel={() => setShowEnterTransition(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PossibleSelves;
