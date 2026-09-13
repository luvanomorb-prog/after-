// frontend/src/pages/FutureSelfExperience.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  IoArrowBack, 
  IoTimeOutline, 
  IoInformationOutline,
  IoGitBranchOutline,
  IoWarningOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';

// استيراد المكونات
import ArrivalSequence from '../components/future-self/ArrivalSequence';
import SimulationWorld from '../components/future-self/SimulationWorld';
import FutureSelfPresence from '../components/future-self/FutureSelfPresence';
import FutureSelfDialogue from '../components/future-self/FutureSelfDialogue';
import ConversationInput from '../components/future-self/ConversationInput';
import ConversationControls from '../components/future-self/ConversationControls';
import MemoryInspector from '../components/future-self/MemoryInspector';
import ScenarioContext from '../components/future-self/ScenarioContext';
import FutureTimeline from '../components/future-self/FutureTimeline';
import WhatIfBranch from '../components/future-self/WhatIfBranch';
import BranchTimeline from '../components/future-self/BranchTimeline';
import UncertaintyIndicator from '../components/future-self/UncertaintyIndicator';
import ReturnToNow from '../components/future-self/ReturnToNow';
import ReflectionFlow from '../components/future-self/ReflectionFlow';
import ActionSelector from '../components/future-self/ActionSelector';

// استيراد المحركات
import { 
  startFutureSimulation, 
  endSimulation,
  generateWhatIfBranch
} from '../lib/future-self/engine';
import { ConversationEngine } from '../lib/future-self/conversation';
import { MemoryEngine } from '../lib/future-self/memory';
import { BranchEngine } from '../lib/future-self/branching';
import { ConsistencyEngine } from '../lib/future-self/consistency';
import { UncertaintyEngine } from '../lib/future-self/uncertainty';

const FutureSelfExperience = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // قراءة المعلمات من الرابط
  const scenarioId = searchParams.get('scenario') || 'builder-2040';
  const targetYear = parseInt(searchParams.get('year')) || 2040;
  const scenarioName = searchParams.get('name') || 'الباني';
  
  // حالات الصفحة
  const [stage, setStage] = useState('arrival'); // arrival | world | discovery | conversation | branch | return | reflection | actions
  const [futureSelf, setFutureSelf] = useState(null);
  const [world, setWorld] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [memoryEngine, setMemoryEngine] = useState(null);
  const [branchEngine, setBranchEngine] = useState(null);
  const [consistencyEngine, setConsistencyEngine] = useState(null);
  const [uncertaintyEngine, setUncertaintyEngine] = useState(null);
  
  // حالات الواجهة
  const [showMemory, setShowMemory] = useState(false);
  const [showContext, setShowContext] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showBranch, setShowBranch] = useState(false);
  const [showReturn, setShowReturn] = useState(false);
  const [showReflection, setShowReflection] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [branches, setBranches] = useState([]);
  const [activeBranch, setActiveBranch] = useState(null);
  const [contradictions, setContradictions] = useState([]);
  const [uncertainties, setUncertainties] = useState([]);
  
  // مراجع
  const conversationRef = useRef(null);
  const containerRef = useRef(null);

  // تهيئة المحاكاة
  useEffect(() => {
    initializeSimulation();
    
    // التنظيف عند الخروج
    return () => {
      if (conversation) {
        conversation.reset();
      }
    };
  }, []);

  // تهيئة المحاكاة
  const initializeSimulation = async () => {
    setIsLoading(true);
    try {
      // بدء المحاكاة
      const data = startFutureSimulation(scenarioId, targetYear);
      setFutureSelf(data.futureSelf);
      setWorld(data.world);
      
      // تهيئة محرك المحادثة
      const convEngine = new ConversationEngine(data);
      setConversation(convEngine);
      
      // تهيئة محرك الذاكرة
      const memEngine = new MemoryEngine(data.futureSelf);
      setMemoryEngine(memEngine);
      
      // تهيئة محرك التفرع
      const brEngine = new BranchEngine(data.futureSelf);
      setBranchEngine(brEngine);
      
      // تهيئة محرك الاتساق
      const consEngine = new ConsistencyEngine(data.futureSelf);
      setConsistencyEngine(consEngine);
      
      // تهيئة محرك عدم اليقين
      const uncEngine = new UncertaintyEngine(data.futureSelf);
      setUncertaintyEngine(uncEngine);
      
      // الكشف عن التناقضات الأولية
      const initialContradictions = consEngine.detectAll();
      setContradictions(initialContradictions);
      
      // حساب حالات عدم اليقين
      const initialUncertainties = uncEngine.analyzeAll();
      setUncertainties(initialUncertainties);
      
      // بدء التسلسل الزمني
      setTimeout(() => setStage('arrival'), 500);
      
    } catch (error) {
      console.error('Error initializing simulation:', error);
      toast.error('حدث خطأ في بدء المحاكاة');
    } finally {
      setIsLoading(false);
    }
  };

  // معالج اكتمال الوصول
  const handleArrivalComplete = useCallback(() => {
    setStage('world');
    setTimeout(() => setStage('discovery'), 3000);
  }, []);

  // معالج اكتمال اكتشاف الذات
  const handleDiscoveryComplete = useCallback(() => {
    setStage('conversation');
    // إضافة رسالة ترحيبية
    if (conversation) {
      setTimeout(async () => {
        const response = await conversation.sendMessage('مرحباً...');
        // تحديث واجهة المحادثة
      }, 1000);
    }
  }, [conversation]);

  // معالج إرسال رسالة
  const handleSendMessage = useCallback(async (message) => {
    if (!conversation) return null;
    
    try {
      const response = await conversation.sendMessage(message);
      
      // التحقق من التناقضات بعد كل رسالة
      if (consistencyEngine) {
        const newContradictions = consistencyEngine.detectAll();
        setContradictions(newContradictions);
      }
      
      // تحديث حالات عدم اليقين
      if (uncertaintyEngine) {
        const newUncertainties = uncertaintyEngine.analyzeAll();
        setUncertainties(newUncertainties);
      }
      
      return response;
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('حدث خطأ في إرسال الرسالة');
      return null;
    }
  }, [conversation, consistencyEngine, uncertaintyEngine]);

  // معالج "ماذا لو"
  const handleWhatIf = useCallback(async (question) => {
    if (!conversation || !branchEngine) return;
    
    setShowBranch(true);
    
    try {
      // توليد فرع جديد
      const branch = generateWhatIfBranch(question, {
        futureSelf,
        conversation
      });
      
      setBranches(prev => [...prev, branch]);
      setActiveBranch(branch);
      
      // إضافة رد من الذات المستقبلية
      const response = await conversation.sendMessage(
        `ماذا لو ${question}؟ دعني أفكر في ذلك...`
      );
      
      toast.success('تم إنشاء فرع جديد');
      
    } catch (error) {
      console.error('Error creating branch:', error);
      toast.error('حدث خطأ في إنشاء الفرع');
    }
  }, [conversation, branchEngine, futureSelf]);

  // معالج تغيير وضع المحادثة
  const handleModeChange = useCallback((mode) => {
    if (conversation) {
      conversation.setMode(mode);
      toast.success(`وضع ${mode === 'reflect' ? 'التأمل' : mode === 'challenge' ? 'التحدي' : 'الاستكشاف'}`);
    }
  }, [conversation]);

  // معالج إنهاء المحاكاة
  const handleEndSimulation = useCallback(() => {
    setShowReturn(true);
  }, []);

  // معالج تأكيد العودة
  const handleReturnConfirm = useCallback(() => {
    const summary = endSimulation(futureSelf?.id || 'unknown');
    setShowReturn(false);
    setShowReflection(true);
  }, [futureSelf]);

  // معالج اكتمال التأمل
  const handleReflectionComplete = useCallback((data) => {
    setShowReflection(false);
    setShowActions(true);
  }, []);

  // معالج اختيار الإجراءات
  const handleActionsComplete = useCallback((actions) => {
    toast.success('تم حفظ تجربة المحاكاة');
    navigate('/archive/simulations');
  }, [navigate]);

  // معالج إغلاق اللوحات
  const handleClosePanel = useCallback(() => {
    setShowMemory(false);
    setShowContext(false);
    setShowTimeline(false);
    setShowBranch(false);
  }, []);

  // عرض حالة التحميل
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">جاري تحميل المحاكاة...</p>
          <p className="text-[10px] text-slate-600">السيناريو: {scenarioName}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-[#070709] text-slate-100 font-sans overflow-hidden"
      dir="rtl"
    >
      {/* خلفية متحركة */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-900/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/3 left-1/4 w-[500px] h-[500px] bg-blue-900/5 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* HUD العلوي */}
      <div className="fixed top-0 left-0 right-0 z-20 px-6 py-4 bg-gradient-to-b from-slate-900/50 to-transparent backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleEndSimulation}
              className="text-[9px] text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
            >
              <IoArrowBack className="w-3 h-3" />
              خروج
            </button>
            <div className="text-[9px] text-slate-500">
              {targetYear} · محاكاة
            </div>
            {futureSelf && (
              <div className="text-[9px] text-purple-400/60">
                {futureSelf.name}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {/* مؤشر التناقضات */}
            {contradictions.length > 0 && (
              <button
                onClick={() => setShowContext(true)}
                className="flex items-center gap-1 text-[9px] text-amber-400/60 hover:text-amber-400 transition"
              >
                <IoWarningOutline className="w-3 h-3" />
                {contradictions.length} تناقض
              </button>
            )}
            
            {/* مؤشر عدم اليقين */}
            {uncertainties.length > 0 && (
              <UncertaintyIndicator 
                uncertainties={uncertainties} 
                onClick={() => setShowContext(true)}
              />
            )}
            
            <button
              onClick={() => setShowMemory(!showMemory)}
              className="text-[9px] text-slate-500 hover:text-slate-300 transition"
            >
              🧠 الذاكرة
            </button>
            
            <button
              onClick={() => setShowTimeline(!showTimeline)}
              className="text-[9px] text-slate-500 hover:text-slate-300 transition"
            >
              📅 الخط الزمني
            </button>
            
            <button
              onClick={() => setShowContext(!showContext)}
              className="text-[9px] text-slate-500 hover:text-slate-300 transition"
            >
              📖 السياق
            </button>
          </div>
        </div>
      </div>

      {/* المحتوى الرئيسي */}
      <div className="relative z-10 h-screen flex items-center justify-center">
        <AnimatePresence mode="wait">
          {stage === 'arrival' && (
            <ArrivalSequence
              key="arrival"
              targetYear={targetYear}
              scenarioName={scenarioName}
              onComplete={handleArrivalComplete}
            />
          )}

          {stage === 'world' && (
            <SimulationWorld
              key="world"
              world={world}
              onComplete={() => {}}
            />
          )}

          {stage === 'discovery' && (
            <FutureSelfPresence
              key="discovery"
              futureSelf={futureSelf}
              onComplete={handleDiscoveryComplete}
            />
          )}

          {stage === 'conversation' && (
            <div className="w-full h-full flex flex-col relative">
              <div className="flex-1 overflow-hidden relative">
                <FutureSelfDialogue
                  ref={conversationRef}
                  futureSelf={futureSelf}
                  conversation={conversation}
                  onMessageReceived={() => {}}
                  contradictions={contradictions}
                  uncertainties={uncertainties}
                />
              </div>
              
              <ConversationInput
                onSend={handleSendMessage}
                disabled={false}
                onWhatIf={handleWhatIf}
              />
              
              <ConversationControls
                onModeChange={handleModeChange}
                currentMode={conversation?.mode || 'reflect'}
                onEnd={handleEndSimulation}
                onWhatIf={() => setShowBranch(true)}
              />
            </div>
          )}

          {stage === 'return' && (
            <ReturnToNow
              key="return"
              onReturn={handleReturnConfirm}
              onCancel={() => setStage('conversation')}
            />
          )}
        </AnimatePresence>
      </div>

      {/* لوحات جانبية */}
      <AnimatePresence>
        {showMemory && memoryEngine && (
          <MemoryInspector
            memory={memoryEngine.getAllMemories()}
            onClose={() => setShowMemory(false)}
            futureSelf={futureSelf}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showContext && futureSelf && (
          <ScenarioContext
            futureSelf={futureSelf}
            contradictions={contradictions}
            uncertainties={uncertainties}
            onClose={() => setShowContext(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTimeline && futureSelf && (
          <FutureTimeline
            experiences={futureSelf.majorExperiences || []}
            onClose={() => setShowTimeline(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBranch && conversation && (
          <WhatIfBranch
            onClose={() => setShowBranch(false)}
            onCreateBranch={handleWhatIf}
            currentContext={conversation.getContext()}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeBranch && (
          <BranchTimeline
            branch={activeBranch}
            onClose={() => setActiveBranch(null)}
          />
        )}
      </AnimatePresence>

      {/* تأمل ما بعد المحاكاة */}
      <AnimatePresence>
        {showReflection && (
          <ReflectionFlow
            sessionData={{
              scenarioId,
              targetYear,
              duration: conversation ? conversation.getHistory().length * 2 : 0,
              messagesCount: conversation ? conversation.getHistory().length : 0
            }}
            onComplete={handleReflectionComplete}
            onSkip={() => {
              setShowReflection(false);
              setShowActions(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* اختيار الإجراءات */}
      <AnimatePresence>
        {showActions && (
          <ActionSelector
            onComplete={handleActionsComplete}
            onSkip={() => navigate('/archive/simulations')}
            suggestions={[
              'بدء مشروع جديد',
              'تطوير المهارات الحالية',
              'تغيير المسار المهني'
            ]}
          />
        )}
      </AnimatePresence>

      {/* HUD السفلي - يظهر فقط في وضع المحادثة */}
      {stage === 'conversation' && (
        <div className="fixed bottom-0 left-0 right-0 z-10 px-6 py-2 bg-gradient-to-t from-slate-900/50 to-transparent backdrop-blur-sm">
          <div className="flex items-center justify-between text-[8px] text-slate-600">
            <div className="flex items-center gap-4">
              <span>المحاكاة النشطة</span>
              <span>•</span>
              <span>{conversation?.getHistory().length || 0} رسائل</span>
              <span>•</span>
              <span>السيناريو: {scenarioName}</span>
            </div>
            <div className="flex items-center gap-4">
              <span>إصدار النموذج: v1.1</span>
              <span>•</span>
              <span className="text-emerald-400/40">● نشط</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FutureSelfExperience;