// frontend/src/components/temporal-dna/TemporalDNAVisualization.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TemporalNode from './TemporalNode';
import TemporalConnection from './TemporalConnection';

const TemporalDNAVisualization = ({ 
  dnaData, 
  selectedYear, 
  onDimensionClick,
  compareData 
}) => {
  const containerRef = useRef(null);
  const [nodes, setNodes] = useState([]);
  const [connections, setConnections] = useState([]);
  const [isHovering, setIsHovering] = useState(false);

  // توليد العقد والاتصالات من البيانات
  useEffect(() => {
    if (!dnaData) return;

    // ترتيب العقد حسب الفئة
    const categories = {
      values: { position: { x: 0, y: -200 }, color: '#7c3aed' },
      goals: { position: { x: 250, y: -100 }, color: '#10b981' },
      habits: { position: { x: -250, y: -100 }, color: '#f59e0b' },
      decisions: { position: { x: 0, y: 0 }, color: '#3b82f6' },
      relationships: { position: { x: 300, y: 100 }, color: '#ec4899' },
      memories: { position: { x: -300, y: 100 }, color: '#8b5cf6' },
      motivations: { position: { x: 150, y: 200 }, color: '#06b6d4' },
      fears: { position: { x: -150, y: 200 }, color: '#ef4444' },
    };

    const newNodes = [];
    const newConnections = [];

    // إنشاء العقد المركزية (Core)
    dnaData.coreIdentity.forEach((core, index) => {
      const angle = (index / dnaData.coreIdentity.length) * Math.PI * 2 - Math.PI / 2;
      const radius = 80;
      newNodes.push({
        id: `core-${core}`,
        name: core,
        category: 'core',
        isCore: true,
        value: 'HIGH',
        source: 'USER_PROVIDED',
        status: 'FACT',
        position: {
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
        },
        year: selectedYear,
        color: '#a78bfa',
      });
    });

    // إنشاء العقد من الأبعاد
    dnaData.dimensions.forEach((dim, index) => {
      if (!dim.category || !categories[dim.category]) return;
      
      const cat = categories[dim.category];
      const offset = 50;
      const spread = 200;
      const categoryIndex = dnaData.dimensions
        .filter(d => d.category === dim.category)
        .indexOf(dim);
      const totalInCategory = dnaData.dimensions
        .filter(d => d.category === dim.category).length;
      
      const angle = (categoryIndex / Math.max(1, totalInCategory)) * Math.PI * 2 - Math.PI / 2;
      const radius = 150 + (categoryIndex % 3) * 30;
      
      newNodes.push({
        id: dim.id || `dim-${index}`,
        name: dim.name,
        category: dim.category,
        isCore: false,
        value: dim.value || 'MODERATE',
        source: dim.source || 'INFERRED',
        status: dim.status || 'INFERENCE',
        position: {
          x: cat.position.x + Math.cos(angle) * radius,
          y: cat.position.y + Math.sin(angle) * radius * 0.7,
        },
        year: dim.year || selectedYear,
        color: cat.color,
        metadata: dim,
      });
    });

    // إنشاء الاتصالات (العقد القريبة تتصل)
    for (let i = 0; i < newNodes.length; i++) {
      for (let j = i + 1; j < newNodes.length; j++) {
        const dx = newNodes[i].position.x - newNodes[j].position.x;
        const dy = newNodes[i].position.y - newNodes[j].position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 300) {
          const strength = 1 - (distance / 300);
          if (strength > 0.3) {
            newConnections.push({
              id: `conn-${i}-${j}`,
              source: newNodes[i].id,
              target: newNodes[j].id,
              strength,
              distance,
            });
          }
        }
      }
    }

    setNodes(newNodes);
    setConnections(newConnections);
  }, [dnaData, selectedYear]);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* خلفية متوهجة */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-96 h-96 rounded-full bg-purple-500/5 blur-[80px] animate-breathe" />
      </div>

      {/* Center Label */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
        <div className="text-2xl font-light text-white/20 tracking-widest">
          {selectedYear}
        </div>
        <div className="text-[8px] text-white/10 tracking-[0.3em] uppercase mt-1">
          Temporal DNA
        </div>
      </div>

      {/* Connections */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {connections.map((conn) => {
          const source = nodes.find(n => n.id === conn.source);
          const target = nodes.find(n => n.id === conn.target);
          if (!source || !target) return null;
          
          return (
            <TemporalConnection
              key={conn.id}
              x1={source.position.x + window.innerWidth / 2}
              y1={source.position.y + window.innerHeight / 2}
              x2={target.position.x + window.innerWidth / 2}
              y2={target.position.y + window.innerHeight / 2}
              strength={conn.strength}
            />
          );
        })}
      </svg>

      {/* Nodes */}
      <div className="absolute inset-0">
        {nodes.map((node) => (
          <TemporalNode
            key={node.id}
            node={node}
            onClick={() => onDimensionClick(node.metadata || node)}
            isHovering={isHovering}
          />
        ))}
      </div>

      {/* Legend - Hidden, only visible on hover */}
      <AnimatePresence>
        {isHovering && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-6 px-6 py-3 bg-slate-900/80 backdrop-blur-xl rounded-full border border-slate-800/50"
          >
            <span className="text-[10px] text-slate-500">LEGEND</span>
            {[
              { label: 'USER', color: '#a78bfa' },
              { label: 'INFERRED', color: '#60a5fa' },
              { label: 'SIMULATION', color: '#34d399' },
              { label: 'ASSUMPTION', color: '#fbbf24' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                <span className="text-[9px] text-slate-400">{item.label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TemporalDNAVisualization;