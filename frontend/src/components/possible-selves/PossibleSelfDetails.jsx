// frontend/src/components/possible-selves/PossibleSelfDetails.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  IoClose, 
  IoEnterOutline, 
  IoGitBranchOutline,
  IoTimeOutline,
  IoWarningOutline
} from 'react-icons/io5';

import ScenarioAssumptions from './ScenarioAssumptions';
import ScenarioTradeoffs from './ScenarioTradeoffs';
import IdentityDelta from './IdentityDelta';
import PossibleSelfTimeline from './PossibleSelfTimeline';
import ScenarioMemory from './ScenarioMemory';

const PossibleSelfDetails = ({ self, onClose, onEnter }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'نظرة عامة' },
    { id: 'deltas', label: 'فروقات الهوية' },
    { id: 'assumptions', label: 'الافتراضات' },
    { id: 'timeline', label: 'الخط الزمني' },
    { id: 'memory', label: 'ذاكرة السيناريو' },
  ];

  return (
    <motion.div
      className="fixed inset-y-0 right-0 w-[480px] max-w-[90vw] bg-[#0a0a0e] border-l border-slate-800/50 shadow-2xl overflow-hidden"
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50">
        <div>
          <h2 className="text-lg font-light text-white tracking-wide">
            {self.name}
          </h2>
          <p className="text-[10px] text-slate-500">
            {self.targetYear} · {self.scenarioType}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEnter()}
            className="px-4 py-1.5 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition border border-purple-500/20 text-[10px] flex items-center gap-1"
          >
            <IoEnterOutline className="w-3 h-3" />
            مقابلة هذه النسخة
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-800/50 transition"
          >
            <IoClose className="w-5 h-5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/50 px-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-4 py-2 text-[10px] transition-all duration-300
              ${activeTab === tab.id
                ? 'text-white border-b-2 border-purple-500'
                : 'text-slate-500 hover:text-slate-300'
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto h-[calc(100%-120px)]">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* الوصف */}
            <div>
              <div className="text-[10px] text-slate-500 mb-1">الوصف</div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {self.description}
              </p>
            </div>

            {/* القيم السائدة */}
            <div>
              <div className="text-[10px] text-slate-500 mb-2">القيم السائدة</div>
              <div className="flex flex-wrap gap-2">
                {self.dominantValues.map((value, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>

            {/* المقايضات */}
            <ScenarioTradeoffs gains={self.gains} tradeoffs={self.tradeoffs} />

            {/* عدم اليقين */}
            <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/10">
              <div className="flex items-center gap-2 mb-2">
                <IoWarningOutline className="w-4 h-4 text-amber-400/60" />
                <span className="text-[10px] text-amber-400/60">عدم اليقين</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1 bg-slate-800 rounded-full">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${(self.uncertaintyLevel || 0.5) * 100}%`,
                      background: self.uncertaintyLevel > 0.6 ? '#f87171' : '#fbbf24'
                    }}
                  />
                </div>
                <span className="text-[9px] text-slate-400">
                  {Math.round((self.uncertaintyLevel || 0.5) * 100)}%
                </span>
              </div>
              <div className="text-[9px] text-slate-500 mt-2">
                {self.uncertaintyLevel > 0.6 ? 'عدم يقين عالٍ' : self.uncertaintyLevel > 0.3 ? 'عدم يقين متوسط' : 'عدم يقين منخفض'}
              </div>
            </div>

            {/* المجهولات */}
            {self.unknowns && self.unknowns.length > 0 && (
              <div>
                <div className="text-[10px] text-slate-500 mb-2">المجهولات</div>
                <div className="space-y-1">
                  {self.unknowns.map((unknown, idx) => (
                    <div key={idx} className="text-[9px] text-slate-400 flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-slate-600" />
                      {unknown}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'deltas' && (
          <IdentityDelta deltas={self.identityDeltas || []} />
        )}

        {activeTab === 'assumptions' && (
          <ScenarioAssumptions assumptions={self.assumptions || []} />
        )}

        {activeTab === 'timeline' && (
          <PossibleSelfTimeline events={self.timeline || []} />
        )}

        {activeTab === 'memory' && (
          <ScenarioMemory 
            scenarioId={self.id}
            createdAt={self.createdAt}
            sourceVersion={self.sourceVersion}
          />
        )}
      </div>
    </motion.div>
  );
};

export default PossibleSelfDetails;