// frontend/src/components/temporal-dna/TemporalConnection.jsx
import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const TemporalConnection = ({ x1, y1, x2, y2, strength }) => {
  const pathRef = useRef(null);

  // حساب طول المسار
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  
  // نقطة التحكم للمنحنى
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 - length * 0.15;

  const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;

  return (
    <motion.path
      ref={pathRef}
      d={pathD}
      fill="none"
      stroke="#6b7280"
      strokeWidth={0.5 + strength * 0.5}
      strokeOpacity={0.15 + strength * 0.3}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ 
        pathLength: 1, 
        opacity: 1,
        transition: {
          duration: 1.2,
          ease: "easeInOut",
          delay: Math.random() * 0.5,
        }
      }}
    />
  );
};

export default TemporalConnection;