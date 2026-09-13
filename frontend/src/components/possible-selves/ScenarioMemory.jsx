// frontend/src/components/possible-selves/ScenarioMemory.jsx
import React from 'react';
import { IoTimeOutline, IoGitBranchOutline, IoChatbubbleOutline } from 'react-icons/io5';

const ScenarioMemory = ({ scenarioId, createdAt, sourceVersion }) => {
  return (
    <div className="space-y-4">
      <div className="text-[10px] text-slate-500">ذاكرة السيناريو</div>
      
      <div className="p-4 rounded-lg bg-slate-900/30 border border-slate-800/30 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[9px] text-slate-500">المعرف</span>
          <span className="text-[9px] text-slate-400 font-mono">{scenarioId}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-[9px] text-slate-500">تاريخ الإنشاء</span>
          <span className="text-[9px] text-slate-400">{createdAt}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-[9px] text-slate-500">إصدار Temporal DNA</span>
          <span className="text-[9px] text-slate-400">{sourceVersion}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-slate-900/20 border border-slate-800/30 text-center">
          <div className="text-[10px] text-slate-500">القرارات</div>
          <div className="text-xl font-light text-white">0</div>
        </div>
        <div className="p-3 rounded-lg bg-slate-900/20 border border-slate-800/30 text-center">
          <div className="text-[10px] text-slate-500">الافتراضات</div>
          <div className="text-xl font-light text-white">0</div>
        </div>
        <div className="p-3 rounded-lg bg-slate-900/20 border border-slate-800/30 text-center">
          <div className="text-[10px] text-slate-500">المحادثات</div>
          <div className="text-xl font-light text-white">0</div>
        </div>
      </div>
    </div>
  );
};

export default ScenarioMemory;