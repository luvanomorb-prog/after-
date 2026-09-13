// frontend/src/components/future-self/FutureSelfExperience.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  IoArrowBack, 
  IoTimeOutline, 
  IoInformationOutline,
  IoGitBranchOutline,
  IoWarningOutline,
  IoClose,
  IoMic,
  IoArrowUp,
  IoChevronDown,
  IoChevronUp,
  IoGitCompare,
  IoLayersOutline,
  IoFingerPrintOutline,
  IoCheckmarkCircle,
  IoRemoveCircle,
  IoAddCircle
} from 'react-icons/io5';
import toast from 'react-hot-toast';

// ============================================
// TYPES & MOCK DATA
// ============================================

const mockFutureSelf = {
  id: 'future-self-builder-2040',
  scenarioId: 'builder-2040',
  name: 'الباني',
  currentAge: 38,
  targetYear: 2040,
  
  personalityEvolution: [
    'أكثر تركيزاً',
    'أقل تفاعلية',
    'أكثر تأملاً',
    'أكثر انتقائية'
  ],
  
  dominantValues: ['الاستقلال', 'الإنجاز', 'الإبداع'],
  
  beliefs: [
    'النجاح الحقيقي هو الاستمرارية',
    'الفشل جزء من العملية',
    'الاستقلال يستحق المخاطرة'
  ],
  
  habits: [
    'عمل منظم',
    'قراءة عميقة',
    'تأمل صباحي'
  ],
  
  majorExperiences: [
    {
      id: 'exp1',
      year: 2030,
      title: 'تغيير مهني كبير',
      description: 'انتقال إلى مجال جديد تماماً',
      type: 'career',
      cause: 'القرارات المتكررة نحو الاستقلال',
      effect: 'استقلالية أعلى ومخاطر محسوبة',
      confidence: 0.7,
      source: 'simulation'
    },
    {
      id: 'exp2',
      year: 2033,
      title: 'فشل مشروع',
      description: 'محاولة فاشلة في بداية جديدة',
      type: 'financial',
      cause: 'مخاطرة عالية في ظل عدم استقرار',
      effect: 'تغيير النهج نحو الحذر المدروس',
      confidence: 0.6,
      source: 'simulation'
    },
    {
      id: 'exp3',
      year: 2038,
      title: 'تعافي ونمو',
      description: 'بناء جديد بعد الفشل',
      type: 'career',
      cause: 'التعلم من التجربة السابقة',
      effect: 'نضج مهني واستدامة',
      confidence: 0.8,
      source: 'simulation'
    }
  ],
  
  decisions: [
    {
      id: 'dec1',
      year: 2028,
      description: 'اختيار المسار الريادي',
      context: 'استقرار مهني مقابل فرصة جديدة',
      alternatives: ['البقاء في الوظيفة', 'بدء مشروع'],
      chosenPath: 'بدء مشروع',
      consequences: ['استقلالية', 'مخاطر مالية', 'نمو شخصي'],
      uncertainty: 0.6
    }
  ],
  
  regrets: [
    'انتظرت طويلاً قبل اتخاذ تلك الخطوة'
  ],
  
  achievements: [
    'بنيت شيئاً استمر أطول مما توقعت',
    'تغلب على خوف الفشل'
  ],
  
  unresolvedQuestions: [
    'ما معنى النجاح حقاً؟',
    'هل هذه الحياة التي اخترتها؟'
  ],
  
  worldview: 'الحياة رحلة من التجارب، والنجاح هو الاستمرارية',
  
  speechProfile: {
    tone: 'reflective',
    pace: 0.4,
    formality: 0.5,
    emotionality: 0.6,
    vocabulary: ['حقيقي', 'يستحق', 'استمرارية', 'نضج'],
    humor: 0.3,
    hesitation: 0.4,
    silenceFrequency: 0.6,
    directness: 0.7
  },
  
  memory: {
    inheritedMemories: [
      'الانتقال من المنزل (2018)',
      'بداية العمل الحر (2022)'
    ],
    simulatedMemories: [
      'تغيير مهني كبير (2030)',
      'فشل مشروع (2033)'
    ],
    conversationMemories: []
  },
  
  uncertainty: [
    'العلاقات المستقبلية',
    'الأحداث العالمية',
    'الفرص غير المتوقعة'
  ],
  
  simulationContext: {
    scenarioId: 'builder-2040',
    scenarioName: 'الباني',
    targetYear: 2040,
    activeAssumptions: [
      'تستمر في تطوير مسارك المهني',
      'تعطي الأولوية للاستقلال المالي'
    ],
    uncertainties: [
      'العلاقات طويلة المدى',
      'تغيرات السوق'
    ],
    sourceVersion: 'v1.1'
  }
};

const mockSimulationWorld = {
  year: 2040,
  timeOfDay: '19:42',
  location: 'غير معروف',
  weather: 'هادئ',
  technologyLevel: 'متقدم',
  environment: 'حضري هادئ',
  socialContext: 'منعزل لكن متصل'
};

const mockConversationResponses = {
  greeting: [
    'جئت أبكر مما توقعت...',
    'أو ربما جئت بالضبط عندما كنت بحاجة.',
    'كانت تمطر هنا منذ لحظات.'
  ],
  reflection: [
    'أفكر في تلك الخيارات التي بدت صغيرة آنذاك.',
    'هل تعلم... بعض القرارات غيّرت كل شيء.',
    'كنت أتساءل متى ستأتي.'
  ],
  challenge: [
    'لماذا تسمي هذا حلمك إذا كنت تختار كل شيء آخر؟',
    'هل أنت خائف من الفشل... أم من معرفة ما سيحدث لو حاولت حقاً؟',
    'ماذا لو كان الخوف هو الشيء الوحيد الذي يمنعك؟'
  ],
  explore: [
    'دعنا نستكشف هذا معاً...',
    'ماذا لو جربنا شيئاً مختلفاً؟',
    'هناك دائماً مسار آخر.'
  ]
};

// ============================================
// ENGINES
// ============================================

class ConversationEngine {
  constructor(context) {
    this.context = context;
    this.history = [];
    this.mode = 'reflect';
    this.isTyping = false;
  }
  
  setMode(mode) {
    this.mode = mode;
    return this;
  }
  
  async sendMessage(message) {
    // إضافة رسالة المستخدم
    this.history.push({
      speaker: 'user',
      text: message,
      timestamp: new Date().toISOString()
    });
    
    this.isTyping = true;
    
    // محاكاة تأخير الكتابة
    await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 800));
    
    // توليد استجابة
    const responseType = this.determineResponseType(message);
    const responses = mockConversationResponses[responseType] || mockConversationResponses.reflection;
    const responseText = responses[Math.floor(Math.random() * responses.length)];
    
    this.isTyping = false;
    
    const response = {
      text: responseText,
      type: responseType,
      timestamp: new Date().toISOString(),
      uncertainty: this.context.futureSelf?.uncertainty?.[Math.floor(Math.random() * (this.context.futureSelf?.uncertainty?.length || 1))] || 'غير معروف'
    };
    
    this.history.push({
      speaker: 'future_self',
      ...response
    });
    
    return response;
  }
  
  determineResponseType(message) {
    if (message.includes('لماذا') || message.includes('ماذا لو') || message.includes('هل')) {
      return 'challenge';
    }
    if (message.includes('أفكر') || message.includes('ربما') || message.includes('قد')) {
      return 'reflection';
    }
    if (message.includes('استكشف') || message.includes('جرب') || message.includes('احتمال')) {
      return 'explore';
    }
    return 'reflection';
  }
  
  getHistory() {
    return this.history;
  }
  
  getLastMessage() {
    return this.history[this.history.length - 1] || null;
  }
  
  getContext() {
    return {
      mode: this.mode,
      messages: this.history.length,
      lastMessage: this.getLastMessage()
    };
  }
  
  reset() {
    this.history = [];
    this.mode = 'reflect';
    return this;
  }
}

class MemoryEngine {
  constructor(futureSelf) {
    this.futureSelf = futureSelf;
    this.memory = futureSelf.memory || { inheritedMemories: [], simulatedMemories: [], conversationMemories: [] };
  }
  
  getInheritedMemories() {
    return this.memory.inheritedMemories.map(memory => ({
      text: memory,
      source: 'real_user',
      type: 'inherited'
    }));
  }
  
  getSimulatedMemories() {
    return this.memory.simulatedMemories.map(memory => ({
      text: memory,
      source: 'simulation',
      type: 'simulated'
    }));
  }
  
  getConversationMemories() {
    return this.memory.conversationMemories.map(memory => ({
      text: memory,
      source: 'conversation',
      type: 'conversation'
    }));
  }
  
  addConversationMemory(text) {
    this.memory.conversationMemories.push(text);
    return this;
  }
  
  getAllMemories() {
    return {
      inherited: this.getInheritedMemories(),
      simulated: this.getSimulatedMemories(),
      conversation: this.getConversationMemories()
    };
  }
}

// ============================================
// SUB-COMPONENTS
// ============================================

// 1. ArrivalSequence
const ArrivalSequence = ({ targetYear, scenarioName, onComplete }) => {
  const [step, setStep] = useState(0);
  
  const steps = [
    { text: `${targetYear}`, delay: 1000, size: 'large' },
    { text: 'المحاكاة نشطة', delay: 1500, size: 'medium' },
    { text: 'الذات الممكنة', delay: 1500, size: 'medium' },
    { text: `السيناريو: ${scenarioName}`, delay: 1500, size: 'medium' },
    { text: 'جاري التحميل...', delay: 2000, size: 'small' }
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
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center z-50"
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
              className={`
                font-light tracking-widest transition-all duration-500
                ${steps[step].size === 'large' ? 'text-6xl text-white' : ''}
                ${steps[step].size === 'medium' ? 'text-3xl text-white/60' : ''}
                ${steps[step].size === 'small' ? 'text-xl text-white/40' : ''}
              `}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
            >
              {steps[step].text}
            </motion.div>
          )}
        </AnimatePresence>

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

// 2. SimulationWorld
const SimulationWorld = ({ world, onComplete }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 500);
    setTimeout(onComplete, 4000);
  }, [onComplete]);

  const worldDescriptions = [
    'المدينة تغيرت.',
    'الشوارع أصبحت أكثر هدوءاً.',
    'عملك لم يعد في مكانه السابق.',
    'بعض الأشياء أصبحت أسهل.',
    'أخرى أصبحت أصعب.'
  ];

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center z-40"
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

// 3. FutureSelfPresence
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
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center z-30"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5 }}
    >
      <div className="text-center space-y-8">
        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: stage >= 1 ? 1 : 0, scale: stage >= 1 ? 1 : 0.8 }}
          transition={{ duration: 1.5 }}
        >
          <div className="w-32 h-32 mx-auto relative">
            <div className="absolute inset-0 rounded-full bg-purple-500/5 border border-purple-500/10" />
            <div className="absolute inset-4 rounded-full bg-purple-500/10 border border-purple-500/20" />
            <div className="absolute inset-8 rounded-full bg-purple-500/20 border border-purple-500/30" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-purple-500/30 animate-pulse" />
            </div>
          </div>
        </motion.div>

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

// 4. FutureSelfDialogue
const FutureSelfDialogue = React.forwardRef(({ 
  futureSelf, 
  conversation, 
  onMessageReceived,
  contradictions = [],
  uncertainties = []
}, ref) => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (conversation) {
      const history = conversation.getHistory();
      setMessages(history);
      setIsTyping(conversation.isTyping || false);
    }
  }, [conversation]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ar-AR', { hour: '2-digit', minute: '2-digit' });
  };

  // رسالة ترحيب أولية
  useEffect(() => {
    if (conversation && messages.length === 0) {
      setTimeout(async () => {
        const response = await conversation.sendMessage('مرحباً...');
        setMessages(conversation.getHistory());
        if (onMessageReceived) onMessageReceived(response);
      }, 1000);
    }
  }, [conversation, messages.length, onMessageReceived]);

  return (
    <div className="w-full h-full flex flex-col" ref={ref}>
      <div className="flex-1 overflow-y-auto px-8 py-12 scroll-smooth" ref={scrollRef}>
        <div className="max-w-3xl mx-auto space-y-6">
          <AnimatePresence>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                className={`flex ${msg.speaker === 'user' ? 'justify-end' : 'justify-start'}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className={`max-w-[70%] ${msg.speaker === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={`text-[9px] text-slate-500 ${
                    msg.speaker === 'user' ? 'text-right' : 'text-left'
                  }`}>
                    {msg.speaker === 'user' ? 'أنت' : futureSelf?.name || 'الذات المستقبلية'}
                  </div>
                  <div className={`
                    px-5 py-3 rounded-2xl transition-all duration-300
                    ${msg.speaker === 'user'
                      ? 'bg-purple-500/10 border border-purple-500/20 text-white'
                      : 'bg-slate-800/30 border border-slate-700/30 text-slate-200'
                    }
                  `}>
                    <p className="text-sm leading-relaxed font-light whitespace-pre-wrap">
                      {msg.text}
                    </p>
                    {msg.uncertainty && msg.speaker === 'future_self' && (
                      <div className="mt-2 text-[8px] text-amber-400/60">
                        ⚡ {msg.uncertainty}
                      </div>
                    )}
                    {msg.type === 'challenge' && (
                      <div className="mt-2 text-[8px] text-amber-400/40">
                        ❓ سؤال تأملي
                      </div>
                    )}
                    {msg.type === 'explore' && (
                      <div className="mt-2 text-[8px] text-emerald-400/40">
                        🧭 استكشاف
                      </div>
                    )}
                  </div>
                  <div className={`text-[8px] text-slate-600 ${
                    msg.speaker === 'user' ? 'text-right' : 'text-left'
                  }`}>
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              className="flex justify-start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="bg-slate-800/30 border border-slate-700/30 rounded-2xl px-5 py-3">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
});

FutureSelfDialogue.displayName = 'FutureSelfDialogue';

// 5. ConversationInput
const ConversationInput = ({ onSend, disabled, onWhatIf }) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  const handleSend = () => {
    if (message.trim() && !disabled) {
      // التحقق من أسئلة "ماذا لو"
      if (message.includes('ماذا لو') && onWhatIf) {
        onWhatIf(message.replace('ماذا لو', '').trim());
      }
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      className="flex-shrink-0 px-8 py-4 border-t border-slate-800/30 bg-gradient-to-b from-transparent to-slate-900/20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
    >
      <div className="max-w-3xl mx-auto">
        <div className={`
          flex items-center gap-3 rounded-full border transition-all duration-300
          ${isFocused 
            ? 'border-purple-500/30 bg-slate-800/20' 
            : 'border-slate-700/30 bg-slate-800/10'
          }
          backdrop-blur-sm px-4 py-1.5
        `}>
          <input
            ref={inputRef}
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="قل شيئاً... أو اكتب 'ماذا لو' لاستكشاف مسار بديل"
            disabled={disabled}
            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-200 placeholder-slate-500 py-2"
            dir="rtl"
          />
          
          <button
            onClick={() => toast.info('قريباً: إدخال صوتي')}
            className="text-slate-500 hover:text-slate-300 transition p-1.5 rounded-full"
          >
            <IoMic className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleSend}
            disabled={!message.trim() || disabled}
            className={`
              p-1.5 rounded-full transition-all duration-300
              ${message.trim() && !disabled
                ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
                : 'text-slate-500 cursor-not-allowed'
              }
            `}
          >
            <IoArrowUp className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-2 text-[8px] text-slate-500 text-center">
          💡 اكتب "ماذا لو" لاستكشاف مسار بديل
        </div>
      </div>
    </motion.div>
  );
};

// 6. ConversationControls
const ConversationControls = ({ onModeChange, currentMode, onEnd, onWhatIf }) => {
  const modes = [
    { id: 'reflect', label: 'تأمل', icon: '◈', description: 'تأمل عميق' },
    { id: 'challenge', label: 'تحدي', icon: '◆', description: 'أسئلة صعبة' },
    { id: 'explore', label: 'استكشاف', icon: '✦', description: 'احتمالات جديدة' }
  ];

  return (
    <motion.div
      className="flex-shrink-0 px-8 py-3 border-t border-slate-800/20 bg-slate-900/10 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.8 }}
    >
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <div className="flex gap-2">
          {modes.map(mode => (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`
                text-[9px] px-3 py-1.5 rounded-full transition-all duration-300 flex items-center gap-1.5
                ${currentMode === mode.id
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : 'bg-slate-800/30 text-slate-500 hover:text-slate-300 hover:bg-slate-700/30'
                }
              `}
            >
              <span>{mode.icon}</span>
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onWhatIf}
            className="text-[9px] text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
          >
            <IoGitBranchOutline className="w-3 h-3" />
            ماذا لو
          </button>
          <button
            onClick={onEnd}
            className="text-[9px] text-slate-500 hover:text-red-400 transition"
          >
            ⚡ إنهاء
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// 7. ScenarioContext Panel
const ScenarioContextPanel = ({ futureSelf, contradictions, uncertainties, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: '📋' },
    { id: 'assumptions', label: 'الافتراضات', icon: '📝' },
    { id: 'contradictions', label: 'التناقضات', icon: '⚠️' },
    { id: 'uncertainties', label: 'عدم اليقين', icon: '❓' }
  ];

  return (
    <motion.div
      className="fixed inset-y-0 left-0 w-[420px] max-w-[90vw] bg-[#0a0a0e] border-r border-slate-800/50 shadow-2xl overflow-hidden z-30"
      initial={{ x: '-100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '-100%', opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50 bg-slate-900/20">
        <div>
          <h3 className="text-sm font-light text-white tracking-wide">📖 سياق السيناريو</h3>
          <p className="text-[9px] text-slate-500">{futureSelf?.name} · {futureSelf?.targetYear}</p>
        </div>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-800/50 transition">
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/50 px-6 overflow-x-auto bg-slate-900/10">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-4 py-2 text-[10px] transition-all duration-300 whitespace-nowrap flex items-center gap-1.5
              ${activeTab === tab.id
                ? 'text-white border-b-2 border-purple-500'
                : 'text-slate-500 hover:text-slate-300'
              }
            `}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto h-[calc(100%-120px)]">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between p-2 rounded bg-slate-900/30">
                  <span className="text-[10px] text-slate-500">الاسم</span>
                  <span className="text-xs text-white">{futureSelf?.name}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-900/30">
                  <span className="text-[10px] text-slate-500">السنة</span>
                  <span className="text-xs text-white">{futureSelf?.targetYear}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-900/30">
                  <span className="text-[10px] text-slate-500">العمر</span>
                  <span className="text-xs text-white">{futureSelf?.currentAge} سنة</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 mb-2">القيم السائدة</div>
                <div className="flex flex-wrap gap-2">
                  {futureSelf?.dominantValues?.map((v, i) => (
                    <span key={i} className="text-[9px] px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400">{v}</span>
                  ))}
                </div>
              </div>
              {futureSelf?.worldview && (
                <div>
                  <div className="text-[10px] text-slate-500 mb-1">نظرة العالم</div>
                  <div className="text-xs text-slate-300 p-3 rounded bg-slate-900/20 border border-slate-800/30">{futureSelf.worldview}</div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'assumptions' && (
            <motion.div key="assumptions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {futureSelf?.simulationContext?.activeAssumptions?.map((a, i) => (
                <div key={i} className="p-3 rounded bg-slate-900/30 border border-slate-800/30 flex items-start gap-3">
                  <div className="mt-1 text-emerald-400/50">◆</div>
                  <span className="text-xs text-slate-300">{a}</span>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'contradictions' && (
            <motion.div key="contradictions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {contradictions?.length > 0 ? contradictions.map((c, i) => (
                <div key={i} className="p-3 rounded bg-amber-500/10 border border-amber-500/20">
                  <div className="flex items-start gap-2">
                    <IoWarningOutline className="w-4 h-4 text-amber-400 mt-0.5" />
                    <span className="text-xs text-slate-300">{c.description}</span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-slate-400 text-sm">لا توجد تناقضات</div>
              )}
            </motion.div>
          )}

          {activeTab === 'uncertainties' && (
            <motion.div key="uncertainties" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {futureSelf?.uncertainty?.map((u, i) => (
                <div key={i} className="p-3 rounded bg-slate-900/30 border border-slate-800/30 flex items-start gap-3">
                  <span className="text-amber-400/50">❓</span>
                  <span className="text-xs text-slate-300">{u}</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// 8. MemoryInspector Panel
const MemoryInspectorPanel = ({ memory, onClose }) => {
  const memoryTypes = [
    { key: 'inherited', label: 'الذاكرة الحقيقية', color: 'bg-blue-400', desc: 'معلومات من المستخدم' },
    { key: 'simulated', label: 'ذاكرة المحاكاة', color: 'bg-emerald-400', desc: 'أحداث السيناريو' },
    { key: 'conversation', label: 'ذاكرة المحادثة', color: 'bg-purple-400', desc: 'ما تم مناقشته' }
  ];

  return (
    <motion.div
      className="fixed inset-y-0 right-0 w-[420px] max-w-[90vw] bg-[#0a0a0e] border-l border-slate-800/50 shadow-2xl overflow-hidden z-30"
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50 bg-slate-900/20">
        <div>
          <h3 className="text-sm font-light text-white">🧠 الذاكرة</h3>
          <p className="text-[9px] text-slate-500">تتبع مصادر المعلومات</p>
        </div>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-800/50 transition">
          <IoClose className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="p-6 overflow-y-auto h-[calc(100%-60px)] space-y-6">
        {memoryTypes.map(type => {
          const items = memory?.[type.key] || [];
          return (
            <div key={type.key}>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${type.color}`} />
                <span className="text-[10px] text-slate-300">{type.label}</span>
                <span className="text-[8px] text-slate-500">({items.length})</span>
              </div>
              <div className="text-[8px] text-slate-500 mb-2">{type.desc}</div>
              {items.length > 0 ? (
                <div className="space-y-1">
                  {items.map((item, i) => (
                    <div key={i} className="text-[9px] text-slate-400 p-2 bg-slate-900/30 rounded border border-slate-800/30">
                      {typeof item === 'string' ? item : item.text || JSON.stringify(item)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[8px] text-slate-500 italic">لا توجد ذكريات</div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

// 9. ReturnToNow
const ReturnToNow = ({ onReturn, onCancel }) => {
  return (
    <motion.div
      className="fixed inset-0 bg-[#070709]/95 backdrop-blur-sm flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="text-center space-y-8 max-w-2xl px-6">
        <motion.div
          className="text-2xl font-light text-white/70 tracking-widest"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          تنتهي المحاكاة هنا.
        </motion.div>

        <motion.div
          className="text-lg font-light text-slate-400/60 tracking-wide leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          ما رأيته لم يكن مستقبلك.
          <br />
          كان مساراً واحداً ممكناً.
        </motion.div>

        <motion.div
          className="flex items-center justify-center gap-4 pt-4 flex-wrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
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

// 10. ReflectionFlow
const ReflectionFlow = ({ onComplete, onSkip }) => {
  const [step, setStep] = useState(0);
  const [reflections, setReflections] = useState({ stayed: '', surprised: '', change: '' });

  const questions = [
    { key: 'stayed', label: 'ما الذي بقي معك من هذه التجربة؟', placeholder: 'اكتب أفكارك...' },
    { key: 'surprised', label: 'ما الذي فاجأك؟', placeholder: 'اكتب ما فاجأك...' },
    { key: 'change', label: 'ما الذي كنت ستغيره؟', placeholder: 'اكتب ما ستغيره...' }
  ];

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      onComplete({ reflections });
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="max-w-2xl w-full px-6 space-y-8">
        <div className="text-center">
          <div className="text-sm font-light text-white/60 tracking-widest">تأمل بعد المحاكاة</div>
          <div className="text-[10px] text-slate-500 mt-2">{step + 1} من {questions.length}</div>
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
            <div className="text-lg font-light text-white/80">{questions[step].label}</div>
            <textarea
              value={reflections[questions[step].key]}
              onChange={(e) => setReflections(prev => ({ ...prev, [questions[step].key]: e.target.value }))}
              placeholder={questions[step].placeholder}
              className="w-full h-32 bg-slate-900/30 border border-slate-800/50 rounded-lg p-4 text-slate-200 placeholder-slate-500 text-sm resize-none focus:outline-none focus:border-purple-500/30 transition"
              dir="rtl"
            />
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between items-center pt-4">
          <button onClick={onSkip} className="text-[9px] text-slate-500 hover:text-slate-300 transition">
            تخطي
          </button>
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

// 11. ActionSelector
const ActionSelector = ({ onComplete, onSkip, suggestions }) => {
  const [actions, setActions] = useState(suggestions || ['', '', '']);

  const handleActionChange = (index, value) => {
    const newActions = [...actions];
    newActions[index] = value;
    setActions(newActions);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#070709] flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="max-w-2xl w-full px-6 space-y-8">
        <div className="text-center">
          <div className="text-sm font-light text-white/60 tracking-widest">ثلاثة إجراءات</div>
          <div className="text-[10px] text-slate-500 mt-2">مقترحات من تجربة المحاكاة</div>
        </div>

        <div className="space-y-4">
          {['ابدأ', 'توقف', 'احمِ'].map((label, index) => (
            <div key={index} className="space-y-1">
              <div className="text-[9px] text-slate-500">{label}</div>
              <input
                type="text"
                value={actions[index] || ''}
                onChange={(e) => handleActionChange(index, e.target.value)}
                placeholder={`${label}...`}
                className="w-full bg-slate-900/30 border border-slate-800/50 rounded-lg p-3 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500/30 transition"
                dir="rtl"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center pt-4">
          <button onClick={onSkip} className="text-[9px] text-slate-500 hover:text-slate-300 transition">
            تخطي
          </button>
          <button
            onClick={() => onComplete(actions.filter(a => a.trim()))}
            className="px-6 py-2 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition border border-purple-500/20 text-xs"
          >
            حفظ الإجراءات
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

const FutureSelfExperience = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // قراءة المعلمات
  const scenarioId = searchParams.get('scenario') || 'builder-2040';
  const targetYear = parseInt(searchParams.get('year')) || 2040;
  const scenarioName = searchParams.get('name') || 'الباني';
  
  // حالات الصفحة
  const [stage, setStage] = useState('arrival');
  const [futureSelf, setFutureSelf] = useState(null);
  const [world, setWorld] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [memoryEngine, setMemoryEngine] = useState(null);
  
  // حالات الواجهة
  const [showMemory, setShowMemory] = useState(false);
  const [showContext, setShowContext] = useState(false);
  const [showReturn, setShowReturn] = useState(false);
  const [showReflection, setShowReflection] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [contradictions, setContradictions] = useState([]);
  const [uncertainties, setUncertainties] = useState([]);
  
  const conversationRef = useRef(null);

  // تهيئة المحاكاة
  useEffect(() => {
    initializeSimulation();
    return () => {
      if (conversation) conversation.reset();
    };
  }, []);

  const initializeSimulation = async () => {
    setIsLoading(true);
    try {
      const data = {
        futureSelf: mockFutureSelf,
        world: mockSimulationWorld
      };
      
      setFutureSelf(data.futureSelf);
      setWorld(data.world);
      
      const convEngine = new ConversationEngine(data);
      setConversation(convEngine);
      
      const memEngine = new MemoryEngine(data.futureSelf);
      setMemoryEngine(memEngine);
      
      // تناقضات تجريبية
      setContradictions([
        { description: 'قيمة "الحرية" العالية تتعارض مع قيمة "الاستقرار" العالية', severity: 'medium' }
      ]);
      
      setUncertainties([
        { description: 'العلاقات طويلة المدى غير معروفة', level: 'high' },
        { description: 'تغيرات السوق المهني', level: 'medium' }
      ]);
      
      setTimeout(() => setStage('arrival'), 500);
    } catch (error) {
      console.error('Error:', error);
      toast.error('حدث خطأ في بدء المحاكاة');
    } finally {
      setIsLoading(false);
    }
  };

  const handleArrivalComplete = useCallback(() => {
    setStage('world');
    setTimeout(() => setStage('discovery'), 3000);
  }, []);

  const handleDiscoveryComplete = useCallback(() => {
    setStage('conversation');
  }, []);

  const handleSendMessage = useCallback(async (message) => {
    if (!conversation) return null;
    try {
      const response = await conversation.sendMessage(message);
      return response;
    } catch (error) {
      console.error('Error:', error);
      toast.error('حدث خطأ في إرسال الرسالة');
      return null;
    }
  }, [conversation]);

  const handleModeChange = useCallback((mode) => {
    if (conversation) {
      conversation.setMode(mode);
      toast.success(`وضع ${mode === 'reflect' ? 'التأمل' : mode === 'challenge' ? 'التحدي' : 'الاستكشاف'}`);
    }
  }, [conversation]);

  const handleWhatIf = useCallback((question) => {
    toast.success(`تم إنشاء فرع جديد لـ: ${question}`);
  }, []);

  const handleEndSimulation = useCallback(() => {
    setShowReturn(true);
  }, []);

  const handleReturnConfirm = useCallback(() => {
    setShowReturn(false);
    setShowReflection(true);
  }, []);

  const handleReflectionComplete = useCallback((data) => {
    setShowReflection(false);
    setShowActions(true);
  }, []);

  const handleActionsComplete = useCallback((actions) => {
    toast.success('تم حفظ تجربة المحاكاة');
    navigate('/archive/simulations');
  }, [navigate]);

  // عرض التحميل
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
    <div className="min-h-screen bg-[#070709] text-slate-100 font-sans overflow-hidden" dir="rtl">
      {/* خلفية */}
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
            <div className="text-[9px] text-slate-500">{targetYear} · محاكاة</div>
            {futureSelf && (
              <div className="text-[9px] text-purple-400/60">{futureSelf.name}</div>
            )}
          </div>
          <div className="flex items-center gap-4">
            {contradictions.length > 0 && (
              <button
                onClick={() => setShowContext(true)}
                className="flex items-center gap-1 text-[9px] text-amber-400/60 hover:text-amber-400 transition"
              >
                <IoWarningOutline className="w-3 h-3" />
                {contradictions.length} تناقض
              </button>
            )}
            <button
              onClick={() => setShowMemory(!showMemory)}
              className="text-[9px] text-slate-500 hover:text-slate-300 transition"
            >
              🧠 الذاكرة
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
            <SimulationWorld key="world" world={world} onComplete={() => {}} />
          )}

          {stage === 'discovery' && (
            <FutureSelfPresence key="discovery" futureSelf={futureSelf} onComplete={handleDiscoveryComplete} />
          )}

          {stage === 'conversation' && (
            <div className="w-full h-full flex flex-col relative">
              <div className="flex-1 overflow-hidden relative">
                <FutureSelfDialogue
                  ref={conversationRef}
                  futureSelf={futureSelf}
                  conversation={conversation}
                  contradictions={contradictions}
                  uncertainties={uncertainties}
                />
              </div>
              
              <ConversationInput onSend={handleSendMessage} onWhatIf={handleWhatIf} />
              
              <ConversationControls
                onModeChange={handleModeChange}
                currentMode={conversation?.mode || 'reflect'}
                onEnd={handleEndSimulation}
                onWhatIf={() => {}}
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* اللوحات الجانبية */}
      <AnimatePresence>
        {showMemory && memoryEngine && (
          <MemoryInspectorPanel
            memory={memoryEngine.getAllMemories()}
            onClose={() => setShowMemory(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showContext && futureSelf && (
          <ScenarioContextPanel
            futureSelf={futureSelf}
            contradictions={contradictions}
            uncertainties={uncertainties}
            onClose={() => setShowContext(false)}
          />
        )}
      </AnimatePresence>

      {/* العودة */}
      <AnimatePresence>
        {showReturn && (
          <ReturnToNow onReturn={handleReturnConfirm} onCancel={() => setShowReturn(false)} />
        )}
      </AnimatePresence>

      {/* التأمل */}
      <AnimatePresence>
        {showReflection && (
          <ReflectionFlow
            onComplete={handleReflectionComplete}
            onSkip={() => {
              setShowReflection(false);
              setShowActions(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* الإجراءات */}
      <AnimatePresence>
        {showActions && (
          <ActionSelector
            onComplete={handleActionsComplete}
            onSkip={() => navigate('/archive/simulations')}
            suggestions={['بدء مشروع جديد', 'تطوير المهارات', 'تغيير المسار']}
          />
        )}
      </AnimatePresence>

      {/* HUD السفلي */}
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