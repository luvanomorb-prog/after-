// frontend/src/components/temporal-dna/TemporalNode.jsx
import React from 'react';
import { motion } from 'framer-motion';

const TemporalNode = ({ node, onClick, isHovering }) => {
  const getValueColor = (value) => {
    const colors = {
      'VERY_HIGH': '#34d399',
      'HIGH': '#60a5fa',
      'MODERATE': '#fbbf24',
      'LOW': '#f87171',
      'UNCERTAIN': '#a78bfa',
      'UNKNOWN': '#6b7280',
    };
    return colors[value] || colors.UNKNOWN;
  };

  const getValueLabel = (value) => {
    const labels = {
      'VERY_HIGH': 'مرتفع جداً',
      'HIGH': 'مرتفع',
      'MODERATE': 'متوسط',
      'LOW': 'منخفض',
      'UNCERTAIN': 'غير مؤكد',
      'UNKNOWN': 'غير معروف',
    };
    return labels[value] || value;
  };

  const getCategoryEmoji = (category) => {
    const emojis = {
      values: '✦',
      goals: '◈',
      habits: '◉',
      decisions: '◆',
      relationships: '♥',
      memories: '◐',
      motivations: '◑',
      fears: '◒',
      core: '●',
    };
    return emojis[category] || '•';
  };

  // موقع العقدة في الشاشة
  const x = node.position.x + window.innerWidth / 2;
  const y = node.position.y + window.innerHeight / 2;

  return (
    <motion.div
      className="absolute cursor-pointer group"
      style={{
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
        transition: { 
          duration: 0.8,
          ease: [0.23, 1, 0.32, 1],
        }
      }}
      whileHover={{ scale: 1.15 }}
      onClick={onClick}
    >
      {/* حلقة التوهج */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, ${node.color}20 0%, transparent 70%)`,
          width: '80px',
          height: '80px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* العقدة الرئيسية */}
      <motion.div
        className={`
          relative flex items-center justify-center
          rounded-full border transition-all duration-300
          ${node.isCore ? 'w-16 h-16' : 'w-12 h-12'}
          ${node.isCore ? 'border-2' : 'border'}
        `}
        style={{
          borderColor: node.isCore ? node.color : `${node.color}66`,
          backgroundColor: `${node.color}15`,
          boxShadow: node.isCore 
            ? `0 0 30px ${node.color}30`
            : 'none',
        }}
        whileHover={{
          boxShadow: `0 0 40px ${node.color}40`,
        }}
      >
        {/* المحتوى الداخلي */}
        <div className="text-center">
          <span className={`${node.isCore ? 'text-lg' : 'text-sm'} font-light`}>
            {getCategoryEmoji(node.category)}
          </span>
          {node.isCore && (
            <div className="absolute -bottom-6 text-[8px] text-slate-400 whitespace-nowrap">
              CORE
            </div>
          )}
        </div>
      </motion.div>

      {/* اسم العقدة */}
      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <div className="text-[10px] text-slate-300 font-light tracking-wide">
          {node.name}
        </div>
        {node.value && !node.isCore && (
          <div 
            className="text-[8px] text-center mt-0.5 font-light"
            style={{ color: getValueColor(node.value) }}
          >
            {getValueLabel(node.value)}
          </div>
        )}
      </div>

      {/* Source Badge - visible on hover */}
      <motion.div
        className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      >
        <div className="text-[6px] px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 whitespace-nowrap">
          {node.source}
        </div>
      </motion.div>

      {/* تأثير التنفس */}
      {node.isCore && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            border: `1px solid ${node.color}20`,
            width: '100%',
            height: '100%',
          }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </motion.div>
  );
};

export default TemporalNode;