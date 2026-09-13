// frontend/src/pages/TemporalDNA.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  IoArrowBack, 
  IoTimeOutline, 
  IoInformationCircleOutline,
  IoGitBranchOutline,
  IoWarningOutline,
  IoCheckmarkCircle,
  IoCloseCircle,
  IoLayersOutline,
  IoGitCompareOutline,
  IoFingerPrintOutline,
} from 'react-icons/io5';
import toast from 'react-hot-toast';

// استيراد المكونات الجديدة
import TemporalDNAVisualization from '../components/temporal-dna/TemporalDNAVisualization';
import TemporalTimeline from '../components/temporal-dna/TemporalTimeline';
import TemporalPanel from '../components/temporal-dna/TemporalPanel';
import TemporalVersioning from '../components/temporal-dna/TemporalVersioning';
import TemporalEvidenceGraph from '../components/temporal-dna/TemporalEvidenceGraph';
import TemporalChangeLog from '../components/temporal-dna/TemporalChangeLog';
import TemporalScenarioFingerprint from '../components/temporal-dna/TemporalScenarioFingerprint';
import TemporalConfidenceBadge from '../components/temporal-dna/TemporalConfidenceBadge';
import TemporalRealityToggle from '../components/temporal-dna/TemporalRealityToggle';

// استيراد المحرك
import { temporalAPI } from '../services/api';

const TemporalDNA = () => {
  const navigate = useNavigate();
  const [selectedYear, setSelectedYear] = useState(2026);
  const [dnaData, setDnaData] = useState(null);
  const [selectedDimension, setSelectedDimension] = useState(null);
  const [showPanel, setShowPanel] = useState(false);
  const [showEvidenceGraph, setShowEvidenceGraph] = useState(false);
  const [showChangeLog, setShowChangeLog] = useState(false);
  const [showScenarioFingerprint, setShowScenarioFingerprint] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [realityToggle, setRealityToggle] = useState('current');
  const [selectedScenario, setSelectedScenario] = useState('future-a');

  const years = [2018, 2020, 2026, 2030, 2035, 2040, 2050, 2060, 2075];

  useEffect(() => {
    loadTemporalDNA(selectedYear);
  }, [selectedYear]);

  const loadTemporalDNA = async (year) => {
    setIsLoading(true);
    try {
      const digitalSelfId = localStorage.getItem('digital_self_id');
      if (!digitalSelfId) {
        throw new Error('Digital self is required before viewing Temporal DNA');
      }
      const data = await temporalAPI.dna(digitalSelfId, year);
      setDnaData(data);
    } catch (error) {
      console.error('Error loading Temporal DNA:', error);
      toast.error('حدث خطأ في تحميل Temporal DNA');
    } finally {
      setIsLoading(false);
    }
  };

  const handleYearChange = (year) => {
    setSelectedYear(year);
  };

  const handleDimensionClick = (dimension) => {
    setSelectedDimension(dimension);
    setShowPanel(true);
  };

  const handlePanelClose = () => {
    setShowPanel(false);
    setSelectedDimension(null);
  };

  const handleRealityToggle = (type) => {
    setRealityToggle(type);
    // تغيير السنة بناءً على نوع الواقع
    if (type === 'historical') setSelectedYear(2020);
    else if (type === 'current') setSelectedYear(2026);
    else if (type === 'simulated') setSelectedYear(2040);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">جاري تحميل Temporal DNA...</p>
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

      <div className="relative z-10 h-screen flex flex-col">
        
        {/* Header */}
        <header className="flex-shrink-0 px-6 py-4 border-b border-slate-800/50 backdrop-blur-sm bg-[#070709]/80">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 rounded-full hover:bg-slate-800/50 transition"
              >
                <IoArrowBack className="w-5 h-5 text-slate-400" />
              </button>
              <div>
                <h1 className="text-xl font-light text-white tracking-tight">
                  TEMPORAL DNA
                </h1>
                <p className="text-xs text-slate-500">
                  {dnaData?.metadata?.realityLabel || 'نموذج متطور للشخصية'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* إصدار DNA */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/30 border border-slate-700/30">
                <IoLayersOutline className="w-3 h-3 text-slate-400" />
                <span className="text-[10px] text-slate-400">
                  {dnaData?.metadata?.version || 'v1'}
                </span>
              </div>
              
              {/* أزرار التحكم */}
              <button
                onClick={() => setShowChangeLog(!showChangeLog)}
                className={`px-3 py-1.5 rounded-full text-[10px] transition ${
                  showChangeLog 
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'
                }`}
              >
                سجل التغييرات
              </button>
              
              <button
                onClick={() => setShowScenarioFingerprint(!showScenarioFingerprint)}
                className={`px-3 py-1.5 rounded-full text-[10px] transition ${
                  showScenarioFingerprint 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'
                }`}
              >
                <IoFingerPrintOutline className="inline w-3 h-3 ml-1" />
                البصمة
              </button>
            </div>
          </div>
        </header>

        {/* Reality Toggle */}
        <div className="flex-shrink-0 px-6 py-2 border-b border-slate-800/30 bg-slate-900/20">
          <TemporalRealityToggle
            active={realityToggle}
            onToggle={handleRealityToggle}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden flex">
          
          {/* Visualization Area */}
          <div className="flex-1 relative">
            <TemporalDNAVisualization
              dnaData={dnaData}
              selectedYear={selectedYear}
              onDimensionClick={handleDimensionClick}
              showEvidenceGraph={showEvidenceGraph}
            />
            
            {/* Temporal Timeline */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
              <TemporalTimeline
                years={years}
                selectedYear={selectedYear}
                onChange={handleYearChange}
              />
            </div>

            {/* Versioning Button */}
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setShowEvidenceGraph(!showEvidenceGraph)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs transition ${
                  showEvidenceGraph
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'
                }`}
              >
                <IoGitCompareOutline className="w-4 h-4" />
                شبكة الأدلة
              </button>
            </div>
          </div>

          {/* Panels */}
          <AnimatePresence>
            {showPanel && selectedDimension && (
              <TemporalPanel
                dimension={selectedDimension}
                onClose={handlePanelClose}
                year={selectedYear}
                dnaData={dnaData}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showEvidenceGraph && dnaData && (
              <TemporalEvidenceGraph
                dnaData={dnaData}
                onClose={() => setShowEvidenceGraph(false)}
                onDimensionClick={handleDimensionClick}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showChangeLog && dnaData && (
              <TemporalChangeLog
                changeLog={dnaData.changeLog}
                onClose={() => setShowChangeLog(false)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showScenarioFingerprint && dnaData && (
              <TemporalScenarioFingerprint
                fingerprints={dnaData.scenarioFingerprints}
                selectedScenario={selectedScenario}
                onSelectScenario={setSelectedScenario}
                onClose={() => setShowScenarioFingerprint(false)}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="flex-shrink-0 px-6 py-3 border-t border-slate-800/50 bg-[#070709]/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] text-slate-600">
            <div className="flex items-center gap-4">
              <span>YOUR MODEL</span>
              <span>•</span>
              <span>You control what AFTER remembers</span>
              <span>•</span>
              <span className="text-slate-500">
                الثقة: {dnaData?.dimensions?.filter(d => d.confidence === 'CONFIRMED').length || 0} مؤكدة
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button className="hover:text-slate-400 transition">EDIT</button>
              <button className="hover:text-slate-400 transition">EXPORT</button>
              <button className="hover:text-slate-400 transition">DELETE</button>
              <button className="hover:text-slate-400 transition">SAVE SNAPSHOT</button>
            </div>
          </div>
        </footer>
        
      </div>
    </div>
  );
};

export default TemporalDNA;
