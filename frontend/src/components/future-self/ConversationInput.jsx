// frontend/src/components/future-self/ConversationInput.jsx
import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { IoArrowUp, IoMic } from 'react-icons/io5';

const ConversationInput = ({ onSend, disabled }) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  const handleSend = () => {
    if (message.trim() && !disabled) {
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
            placeholder="قل شيئاً..."
            disabled={disabled}
            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-200 placeholder-slate-500 py-2"
            dir="rtl"
          />
          
          <button
            onClick={() => {}}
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
      </div>
    </motion.div>
  );
};

export default ConversationInput;