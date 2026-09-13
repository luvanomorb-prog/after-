// frontend/src/components/future-self/FutureSelfDialogue.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FutureSelfDialogue = ({ futureSelf, conversation, onMessageReceived }) => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const containerRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (conversation) {
      const history = conversation.getHistory();
      setMessages(history);
    }
  }, [conversation]);

  useEffect(() => {
    // التمرير إلى الأسفل عند إضافة رسائل جديدة
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ar-AR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* رسائل الترحيب */}
      <div className="flex-1 overflow-y-auto px-8 py-12" ref={scrollRef}>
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
                    <p className="text-sm leading-relaxed font-light">
                      {msg.text}
                    </p>
                    {msg.uncertainty && (
                      <div className="mt-2 text-[8px] text-amber-400/60">
                        ⚡ {msg.uncertainty}
                      </div>
                    )}
                    {msg.type === 'challenge' && (
                      <div className="mt-2 text-[8px] text-amber-400/40">
                        ❓ سؤال تأملي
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

          {/* مؤشر الكتابة */}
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
};

export default FutureSelfDialogue;