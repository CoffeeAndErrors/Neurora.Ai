import { useState, useRef, useEffect } from 'react';
import { Activity, Satellite, BookOpen, ArrowRight, Twitter, Linkedin, Github, Menu, Orbit, UploadCloud, FileText, X, Zap, Calendar, Users, RotateCcw, AlertTriangle, Search, LayoutGrid, List, MessageSquare, Loader2, RefreshCw, Download, CheckCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ComposedChart, Bar } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './index.css';

function App() {
  const titleContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 }
    }
  };
  const titleWord = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  const [crewFile, setCrewFile] = useState(null);
  const [isCrewDragging, setIsCrewDragging] = useState(false);
  const crewInputRef = useRef(null);

  const telemetryFileState = useState(null);
  const telemetryFile = telemetryFileState[0];
  const setTelemetryFile = telemetryFileState[1];
  const [isTelemetryDragging, setIsTelemetryDragging] = useState(false);
  const telemetryInputRef = useRef(null);

  const [showDashboard, setShowDashboard] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [sessionData, setSessionData] = useState(() => {
    const savedId = sessionStorage.getItem('neurora_session_id');
    const savedData = sessionStorage.getItem('neurora_session_data');
    if (savedId && savedData) return JSON.parse(savedData);
    return null;
  });

  const [exportPayload, setExportPayload] = useState(null);
  // Export PDF report handler
  const handleExport = () => {
    if (sessionData) {
      setExportPayload({ type: 'dashboard', data: sessionData });
    }
  };
  const [exportToast, setExportToast] = useState(false);

  useEffect(() => {
    if (sessionData && !showArchive) {
      setShowDashboard(true);
    }
  }, [sessionData, showArchive]);

  const handleSync = async () => {
    if (!crewFile || !telemetryFile) return;
    setIsUploading(true);
    setUploadError(null);
    const formData = new FormData();
    formData.append('crew_file', crewFile);
    formData.append('spacecraft_file', telemetryFile);

    try {
      const res = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Upload failed');
      }
      
      const data = await res.json();
      setSessionData(data);
      sessionStorage.setItem('neurora_session_id', data.session_id);
      sessionStorage.setItem('neurora_session_data', JSON.stringify(data));
      setShowDashboard(true);
    } catch(e) {
      setUploadError(e.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e, setDragging) => {
    e.preventDefault();
    setDragging(true);
  };
  
  const handleDragLeave = (e, setDragging) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e, setFile, setDragging) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e, setFile) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };
  return (
    <div className="app-container">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="bg-video"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4"
      />
      
      <AnimatePresence mode="wait">
      {showArchive ? (
        <motion.div 
          key="archive" 
          initial={{ opacity: 0, y: 16 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -16 }} 
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full h-full absolute inset-0 z-50"
        >
          <Archive 
            onBack={() => { setShowArchive(false); setShowDashboard(true); }}
            onOpenDashboard={() => { setShowArchive(false); setShowDashboard(true); }}
            onExport={(payload) => setExportPayload(payload)}
          />
        </motion.div>
      ) : showDashboard && sessionData ? (
        <motion.div 
          key="dashboard"
          initial={{ opacity: 0, y: 16 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -16 }} 
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full h-full"
        >
          <Dashboard 
            sessionData={sessionData}
            onNewMission={() => { 
              setShowDashboard(false); 
              setSessionData(null); 
              sessionStorage.removeItem('neurora_session_id');
              sessionStorage.removeItem('neurora_session_data');
              setCrewFile(null);
              setTelemetryFile(null);
            }} 
            onOpenArchive={() => setShowArchive(true)}
            onExport={(payload) => setExportPayload(payload)}
          />
        </motion.div>
      ) : (
        <motion.div 
          key="home"
          className="w-full h-full"
          initial={{ opacity: 0, y: 16 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -16 }} 
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        >
        <div className="content-layer w-full h-full flex flex-col lg:flex-row">
        {/* Left Panel */}
        <div className="panel-left-wrapper flex-1">
          <div className="liquid-glass-strong" style={{ position: 'absolute', inset: '0.5rem', borderRadius: '1.5rem' }}></div>
          
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }} className="sm:inset-4 inset-2">
            {/* Nav */}
            <div className="top-navbar liquid-glass-strong flex flex-wrap gap-2 justify-between items-center px-4 py-2 rounded-b-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <button className="nav-btn liquid-glass-strong px-3 py-1 rounded" onClick={() => setShowDashboard(true)}>
                  Dashboard
                </button>
                <button className="nav-btn liquid-glass-strong px-3 py-1 rounded" onClick={() => setShowArchive(true)}>
                  Mission Archive
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button className="nav-btn liquid-glass-strong px-3 py-1 rounded" onClick={handleExport} disabled={!sessionData}>
                  Export Report
                </button>
                <button className="nav-btn liquid-glass-strong px-3 py-1 rounded" onClick={() => {
                  // Reset for a new mission
                  setShowDashboard(false);
                  setSessionData(null);
                  sessionStorage.removeItem('neurora_session_id');
                  sessionStorage.removeItem('neurora_session_data');
                  setCrewFile(null);
                  setTelemetryFile(null);
                }}>
                  New Mission
                </button>
              </div>
            </div>

            {/* Hero Center */}
            <div className="hero-center">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                <Orbit className="hero-large-logo" />
              </motion.div>
              
              <motion.h1 
                className="hero-title text-4xl sm:text-5xl lg:text-7xl"
                variants={titleContainer}
                initial="hidden"
                animate="show"
              >
                {"Where human limits".split(" ").map((w, i) => (
                  <motion.span key={`w1-${i}`} variants={titleWord} style={{ display: 'inline-block', marginRight: '0.3em' }}>{w}</motion.span>
                ))}
                <span className="italic">
                  {"meet machine intelligence".split(" ").map((w, i) => (
                    <motion.span key={`w2-${i}`} variants={titleWord} style={{ display: 'inline-block', marginRight: '0.3em' }}>{w}</motion.span>
                  ))}
                </span>
              </motion.h1>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
                className="flex flex-col items-center sm:items-start"
              >
                <motion.button 
                  className="cta-button liquid-glass-strong"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSync}
                >
                  <div className="cta-icon-wrapper">
                    <Activity size={16} />
                  </div>
                  Sync & Analyze
                </motion.button>

                <div className="pill-group flex-wrap gap-2">
                  <span className="pill-glass liquid-glass">Crew Biometrics</span>
                  <span className="pill-glass liquid-glass">Mission Sync</span>
                  <span className="pill-glass liquid-glass">Risk Forecast</span>
                </div>
              </motion.div>
            </div>

            {/* Bottom Quote */}
            <motion.div 
              className="hero-bottom hidden sm:flex"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <span className="label-mission">MISSION INTELLIGENCE</span>
              <p className="quote-text font-serif italic" style={{ fontSize: '1.25rem' }}>
                "We watch what no instrument was built to see."
              </p>
              <div className="quote-author">
                NEURORA SYSTEMS
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="panel-right hidden lg:flex">
          {/* Top Bar */}
          <div className="right-top-bar">
            <div className="social-pill liquid-glass">
              <a href="#" className="social-link"><Twitter size={16} /></a>
              <a href="#" className="social-link"><Linkedin size={16} /></a>
              <a href="#" className="social-link"><Github size={16} /></a>
              <a href="#" className="social-link"><ArrowRight size={16} /></a>
            </div>
            
            <button className="account-btn liquid-glass">
              <Satellite size={20} />
            </button>
          </div>

          {/* Community Card */}
          <div className="community-card liquid-glass">
            <h3 className="community-title">Join mission control</h3>
            <p className="community-desc">
              Live platform for real-time crew-spacecraft sync analysis
            </p>
          </div>

          {/* Feature Section */}
          <div className="feature-section liquid-glass">
            <div className="feature-cards">
              <div className="feature-card liquid-glass">
                <div className="icon-container">
                  <Activity size={16} />
                </div>
                <span className="feature-card-title">Risk Scoring</span>
              </div>
              
              <div className="feature-card liquid-glass">
                <div className="icon-container">
                  <BookOpen size={16} />
                </div>
                <span className="feature-card-title">Mission Archive</span>
              </div>
            </div>

            <div className="bottom-card liquid-glass">
              <div className="thumbnail liquid-glass"></div>
              <div className="bottom-card-content">
                <h4 className="bottom-card-title">Compound Fatigue Detection</h4>
                <p className="bottom-card-desc">
                  AI flags dangerous crew-spacecraft overlap moments in real time
                </p>
              </div>
              <button className="plus-btn liquid-glass">
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Ingestion Section */}
      <div className="data-section" id="data-ingestion">
        <div className="data-header">
          <span className="data-subtitle">DATA INGESTION</span>
          <h2 className="data-title">Upload your <span className="italic">mission data</span></h2>
          <p className="data-desc">Two streams. One unified intelligence.</p>
        </div>

        <div className="data-content flex-col lg:flex-row" style={{ maxWidth: '72rem', margin: '0 auto', width: '100%', display: 'flex' }}>
          {/* Panel 1 */}
          <motion.div 
            className="data-panel liquid-glass-strong w-full lg:w-auto min-h-[280px] lg:min-h-0"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="panel-header">
              <div className="panel-icon-row">
                <div className="panel-icon"><Activity size={20} /></div>
                <span className="panel-title">Crew Biometrics</span>
              </div>
              <span className="panel-subtext">Heart rate · HRV · Reaction time · Sleep · Cortisol</span>
            </div>
            
            <div 
              className={`drop-zone liquid-glass ${isCrewDragging ? 'drag-active liquid-glass-strong' : ''}`}
              onDragOver={(e) => handleDragOver(e, setIsCrewDragging)}
              onDragLeave={(e) => handleDragLeave(e, setIsCrewDragging)}
              onDrop={(e) => handleDrop(e, setCrewFile, setIsCrewDragging)}
              onClick={() => crewInputRef.current?.click()}
            >
              <input 
                type="file" 
                className="hidden-input" 
                accept=".csv,.json"
                ref={crewInputRef}
                onChange={(e) => handleFileChange(e, setCrewFile)}
              />
              
              {crewFile ? (
                <div className="file-pill liquid-glass-strong" onClick={(e) => e.stopPropagation()}>
                  <FileText size={14} style={{ color: 'hsla(var(--color-white), 0.8)' }} />
                  <span className="file-name">{crewFile.name}</span>
                  <button className="clear-btn" onClick={() => setCrewFile(null)}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="drop-zone-content">
                  <UploadCloud className="drop-icon" />
                  <span className="drop-text">Drop CSV or JSON here</span>
                  <span className="drop-subtext">or browse files</span>
                </div>
              )}
            </div>
            
            <div className="format-pills-row" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
              <span className="format-pill liquid-glass">CSV</span>
              <span className="format-pill liquid-glass">JSON</span>
            </div>
          </motion.div>

          {/* Divider */}
          <div className="panel-divider hidden lg:flex">
            <div className="divider-circle liquid-glass">
              <Zap size={16} style={{ color: 'hsla(var(--color-white), 0.4)' }} />
            </div>
          </div>

          {/* Panel 2 */}
          <motion.div 
            className="data-panel liquid-glass-strong w-full lg:w-auto min-h-[280px] lg:min-h-0"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="panel-header">
              <div className="panel-icon-row">
                <div className="panel-icon"><Satellite size={20} /></div>
                <span className="panel-title">Spacecraft Telemetry</span>
              </div>
              <span className="panel-subtext">Thruster logs · Power bus · Anomaly events · Attitude data</span>
            </div>
            
            <div 
              className={`drop-zone liquid-glass ${isTelemetryDragging ? 'drag-active liquid-glass-strong' : ''}`}
              onDragOver={(e) => handleDragOver(e, setIsTelemetryDragging)}
              onDragLeave={(e) => handleDragLeave(e, setIsTelemetryDragging)}
              onDrop={(e) => handleDrop(e, setTelemetryFile, setIsTelemetryDragging)}
              onClick={() => telemetryInputRef.current?.click()}
            >
              <input 
                type="file" 
                className="hidden-input" 
                accept=".csv,.json"
                ref={telemetryInputRef}
                onChange={(e) => handleFileChange(e, setTelemetryFile)}
              />
              
              {telemetryFile ? (
                <div className="file-pill liquid-glass-strong" onClick={(e) => e.stopPropagation()}>
                  <FileText size={14} style={{ color: 'hsla(var(--color-white), 0.8)' }} />
                  <span className="file-name">{telemetryFile.name}</span>
                  <button className="clear-btn" onClick={() => setTelemetryFile(null)}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="drop-zone-content">
                  <UploadCloud className="drop-icon" />
                  <span className="drop-text">Drop CSV or JSON here</span>
                  <span className="drop-subtext">or browse files</span>
                </div>
              )}
            </div>
            
            <div className="format-pills-row" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
              <span className="format-pill liquid-glass">CSV</span>
              <span className="format-pill liquid-glass">JSON</span>
            </div>
          </motion.div>
        </div>

        <div className="action-container">
          {uploadError && (
             <div className="liquid-glass-strong p-3 mb-4 rounded-2xl flex items-center gap-2" style={{ color: 'hsla(var(--color-white), 0.7)', fontSize: '0.75rem' }}>
                <AlertTriangle size={14} />
                <span>{uploadError}</span>
             </div>
          )}
          {isUploading ? (
             <div className="liquid-glass-strong px-8 py-4 rounded-full flex flex-col items-center gap-2">
                <div className="pulse-dot"></div>
                <span style={{ fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontSize: '0.875rem', color: 'hsla(var(--color-white), 0.5)' }}>Fusing data streams...</span>
             </div>
          ) : (
            <motion.button 
              className="sync-btn liquid-glass-strong w-full lg:w-auto"
              disabled={!crewFile || !telemetryFile}
              onClick={handleSync}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="sync-icon-wrapper">
                <Zap size={16} />
              </div>
              Sync & Analyze
            </motion.button>
          )}
          {!isUploading && !uploadError && <span className="sync-subtext">Both streams required to begin analysis</span>}
        </div>
      </div>
        </motion.div>
      )}
      </AnimatePresence>
      
      {/* Toast Notification for App-level */}
      <AnimatePresence>
        {exportToast && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            className="fixed bottom-6 right-6 z-[100] liquid-glass-strong rounded-2xl p-4 flex items-center gap-3 text-white/90"
          >
            <CheckCircle className="text-green-400" size={20} />
            <span className="text-sm">Report exported successfully</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF Export Renderer Engine */}
      {exportPayload && (
        <PdfExportRenderer 
           payload={exportPayload} 
           onComplete={(success) => { 
             setExportPayload(null); 
             if(success) { setExportToast(true); setTimeout(() => setExportToast(false), 3000); } 
           }} 
        />
      )}
    </div>
  );
}

const archiveMissions = [
  { id: '001', name: 'Artemis Endurance Run', duration: 34, peakRisk: 9.8, flags: 7, summary: 'Severe overlap during orbital correction burn', sparkline: [{v:2},{v:3},{v:2},{v:5},{v:8},{v:9.8},{v:4}] },
  { id: '002', name: 'Helios Deep Survey', duration: 28, peakRisk: 7.4, flags: 4, summary: 'Elevated thruster load coincided with crew fatigue peak', sparkline: [{v:1},{v:2},{v:4},{v:7.4},{v:3},{v:2}] },
  { id: '003', name: 'Vega Proximity Op', duration: 18, peakRisk: 6.1, flags: 3, summary: 'Moderate risk during proximity maneuver on Day 14', sparkline: [{v:0},{v:1},{v:2},{v:6.1},{v:1}] },
  { id: '004', name: 'Orion Baseline Test', duration: 12, peakRisk: 3.2, flags: 1, summary: 'Nominal mission, single minor power anomaly', sparkline: [{v:1},{v:2},{v:3.2},{v:1},{v:0}] },
  { id: '005', name: 'Solaris Repair Seq', duration: 22, peakRisk: 8.9, flags: 6, summary: 'Critical EVA overlap event on Day 19', sparkline: [{v:2},{v:3},{v:4},{v:8.9},{v:2}] },
  { id: '006', name: 'Nova Long Haul', duration: 45, peakRisk: 7.1, flags: 5, summary: 'Sustained mid-mission crew stress elevation', sparkline: [{v:3},{v:4},{v:7.1},{v:6},{v:4},{v:2}] },
  { id: '007', name: 'Meridian Cold Boot', duration: 9, peakRisk: 2.8, flags: 0, summary: 'Fully nominal short mission, clean baseline', sparkline: [{v:1},{v:2.8},{v:1},{v:0}] },
];

function Dashboard({ onNewMission, onOpenArchive, onExport, sessionData }) {
  const defaultDay = sessionData ? sessionData.peak_risk_day : 34;
  const [messages, setMessages] = useState([
    { role: 'ai', content: `Mission AI initialized. All telemetry streams and biometric sensors are active. How can I assist you with Day ${defaultDay} data?` }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [activeTab, setActiveTab] = useState('Timeline');
  const [isExporting, setIsExporting] = useState(false);
  const [exportToast, setExportToast] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const chartDataRaw = sessionData ? sessionData.mission_days.map((day, i) => ({
    day,
    crew: sessionData.crew_stress_scores[i],
    space: sessionData.spacecraft_anomaly_scores[i],
    compound: sessionData.compound_risk_scores[i]
  })) : [];
  
  const riskData = Object.values(
    chartDataRaw.reduce((acc, cur) => {
        if (!acc[cur.day] || cur.compound > acc[cur.day].compound) {
            acc[cur.day] = cur
        }
        return acc
    }, {})
  );

  const handleSend = async (text) => {
    const content = typeof text === 'string' ? text : inputValue;
    if (!content.trim()) return;
    
    setMessages(prev => [...prev, { role: 'user', content }]);
    setInputValue('');
    setIsTyping(true);
    setChatError(null);
    
    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionData.session_id,
          message: content,
          mode: 'dashboard'
        })
      });

      if (!response.ok) {
        throw new Error(response.status === 504 ? "Connection lost — retry?" : "Network error");
      }

      setIsTyping(false);
      let startedAi = false;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamDone = false;

      while (!streamDone) {
        const { value, done: doneReading } = await reader.read();
        streamDone = doneReading;
        if (value) {
          const chunkStr = decoder.decode(value, { stream: true });
          const lines = chunkStr.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
               const dataStr = line.slice(6);
               if (dataStr === '[DONE]') {
                 streamDone = true; break;
               }
               if (dataStr) {
                 if (!startedAi) {
                   setMessages(prev => [...prev, { role: 'ai', content: '' }]);
                   startedAi = true;
                 }
                 const actualText = dataStr.replace(/\\n/g, '\n');
                 setMessages(prev => {
                   const newMsgs = [...prev];
                   const lastIdx = newMsgs.length - 1;
                   newMsgs[lastIdx] = { ...newMsgs[lastIdx], content: newMsgs[lastIdx].content + actualText };
                   return newMsgs;
                 });
               }
            }
          }
        }
      }
    } catch(e) {
      setIsTyping(false);
      setChatError(e.message);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Top Navbar */}
      <div className="dash-navbar liquid-glass-strong">
        <div className="nav-left">
          <Orbit size={24} />
          <span className="font-semibold tracking-tighter hidden sm:inline" style={{ fontWeight: 600 }}>neurora</span>
          <div className="nav-divider hidden sm:block"></div>
          <span className="section-label hidden sm:inline" style={{ margin: 0 }}>MISSION INTEL ACTIVE</span>
          <div className="pulse-dot hidden sm:block"></div>
        </div>
        <div className="nav-right" style={{ flexWrap: 'wrap', justifyContent: 'flex-end', rowGap: '0.5rem' }}>
          <motion.button 
            onClick={() => onExport({ type: 'dashboard', data: sessionData })} 
            className="live-pill liquid-glass px-4 py-1.5 rounded-full text-white/70" 
            style={{ border: 'none', cursor: 'pointer', marginRight: '0.25rem' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Download size={14} />
            <span className="hidden sm:inline" style={{ marginLeft: '0.5rem' }}>Export Report</span>
          </motion.button>
          <motion.button 
            onClick={onOpenArchive} 
            className="live-pill liquid-glass px-4 py-1.5 rounded-full text-white/80" 
            style={{ border: 'none', cursor: 'pointer', marginRight: '0.5rem' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="hidden lg:inline">Mission Archive</span>
            <BookOpen size={14} className="lg:ml-2 opacity-50" />
          </motion.button>
          <div className="live-pill liquid-glass px-4 py-1 rounded-full text-white/80" style={{ padding: '0.25rem 1rem' }}>
            <span style={{ fontWeight: 500 }}>Day {sessionData ? sessionData.peak_risk_day : 34}</span>
            <Calendar size={14} className="ml-2 opacity-50 hidden sm:inline" />
          </div>
          <div className="live-pill liquid-glass px-4 py-1 rounded-full text-white/80 hidden xl:flex" style={{ padding: '0.25rem 1rem' }}>
            <span style={{ fontWeight: 500 }}>Crew: 4 Active</span>
            <Users size={14} className="ml-2 opacity-50" />
          </div>
          <motion.button 
            onClick={onNewMission} 
            className="live-pill liquid-glass-strong px-4 py-1 rounded-full text-white/70" 
            style={{ border: 'none', cursor: 'pointer', padding: '0.375rem 1rem' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="hidden sm:inline">New Mission</span>
            <RotateCcw size={14} className="sm:ml-2 opacity-50" />
          </motion.button>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div 
        className="liquid-glass-strong rounded-2xl mx-4 mt-2 px-2 py-2 gap-2 justify-between"
        style={{ display: typeof window !== 'undefined' && window.innerWidth >= 1024 ? 'none' : 'flex', flexDirection: 'row' }}
      >
        {['Streams', 'Timeline', 'Mission AI'].map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 text-center text-xs py-2 px-2 rounded-xl transition-colors ${activeTab === tab ? 'liquid-glass-strong text-white/90' : 'text-white/50'}`}
            style={{ whiteSpace: 'nowrap' }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="dash-body flex flex-col lg:flex-row pt-4 gap-4 px-4 pb-4 lg:h-[calc(100vh-80px)]">
        {/* Left Sidebar */}
        <motion.div 
          className={`dash-sidebar liquid-glass-strong ${activeTab === 'Streams' ? 'flex w-full' : 'hidden lg:flex'} flex-col gap-4 p-5 rounded-3xl h-full overflow-y-auto scrollbar-hide pb-4`}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.5, ease: 'easeOut' }}
        >
          <span className="section-label">STREAM STATUS</span>
          
          <div className="sidebar-card liquid-glass flex-shrink-0">
            <div className="sidebar-card-header">
              <div className="sidebar-card-title"><Activity size={16} /> Crew Biometrics</div>
              <div className="live-pill"><span className="dot">●</span> Live</div>
            </div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">Avg Heart Rate</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.avg_heart_rate : '—'} bpm</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '60%' }}></div></div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">HRV Score</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.avg_hrv : '—'} ms</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '40%' }}></div></div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">Reaction Time</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.avg_reaction_time : '—'} ms</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '75%' }}></div></div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">Sleep Deficit</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.avg_sleep_deficit : '—'} hrs</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '30%' }}></div></div>
          </div>

          <div className="sidebar-card liquid-glass flex-shrink-0">
            <div className="sidebar-card-header">
              <div className="sidebar-card-title"><Satellite size={16} /> Spacecraft Telemetry</div>
              <div className="live-pill"><span className="dot">●</span> Live</div>
            </div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">Avg Power Bus</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.avg_power_bus : '—'}%</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '94%' }}></div></div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">Thruster Load</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.avg_thruster_load : '—'}%</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '67%' }}></div></div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">Total Anomalies</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.total_anomalies : '—'} events</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '15%' }}></div></div>
            
            <div className="flex flex-row justify-between items-center py-1.5">
              <span className="metric-label">Attitude Error</span>
              <span className="metric-value">{sessionData ? sessionData.summary_stats.avg_attitude_error : '—'}°</span>
            </div>
            <div className="metric-bar-bg mt-1 mb-2"><div className="metric-bar-fill" style={{ width: '5%' }}></div></div>
          </div>

          <div className="risk-block liquid-glass-strong mt-auto pt-4 border-t border-white/5 flex-shrink-0">
            <span className="section-label">COMPOUND RISK</span>
            <div className="risk-score-wrapper">
              <span className="risk-large">{sessionData ? sessionData.peak_risk.toFixed(1) : '—'}</span>
              <span className="risk-small">/10</span>
            </div>
            <span className="risk-subtext">Avg: {sessionData ? sessionData.summary_stats.avg_compound_risk.toFixed(1) : '—'} across total mission</span>
            <div className="metric-bar-bg" style={{ backgroundColor: 'rgba(255,255,255,0.05)', marginTop: '1rem' }}>
              <div className="metric-bar-fill" style={{ width: `${sessionData ? (sessionData.peak_risk * 10) : 0}%`, backgroundColor: 'rgba(255,255,255,0.6)' }}></div>
            </div>
          </div>
        </motion.div>

        {/* Center Main Panel */}
        <motion.div 
          className={`dash-main liquid-glass-strong ${activeTab === 'Timeline' ? 'flex w-full' : 'hidden lg:flex'} flex-col w-full lg:w-[52%] p-5 rounded-3xl`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5, ease: 'easeOut' }}
        >
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Mission Timeline</h3>
              <p className="chart-subtext">Compound Risk Score · Mission Elapsed Time</p>
            </div>
            <div className="time-toggles liquid-glass">
              <span className="time-toggle">1D</span>
              <span className="time-toggle" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>7D</span>
            </div>
          </div>

          <div className="chart-wrapper h-[280px] lg:h-[320px]">
             <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={riskData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{fill: 'rgba(255,255,255,0.3)', fontSize: 12}} interval="preserveStartEnd" tickCount={10} />
                <YAxis domain={[0, 10]} stroke="rgba(255,255,255,0.3)" tick={{fill: 'rgba(255,255,255,0.3)', fontSize: 12}} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', backdropFilter: 'blur(10px)' }}
                  itemStyle={{ color: 'rgba(255,255,255,0.8)' }}
                />
                <Area type="monotone" dataKey="crew" stroke="rgba(255,255,255,0.5)" fill="rgba(255,255,255,0.05)" strokeWidth={2} name="Crew Stress" isAnimationActive={true} animationDuration={1200} animationEasing="ease-out" />
                <Area type="monotone" dataKey="space" stroke="rgba(255,255,255,0.3)" fill="rgba(255,255,255,0.03)" strokeWidth={2} name="Spacecraft Anomaly" isAnimationActive={true} animationDuration={1200} animationEasing="ease-out" />
                <Bar dataKey="compound" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.4)" radius={[4, 4, 0, 0]} name="Compound Risk" onClick={(data) => handleSend(`Explain what happened on Day ${data.day}`)} style={{ cursor: 'pointer' }} isAnimationActive={true} animationDuration={1200} animationEasing="ease-out" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="legend-row">
            <span className="legend-pill liquid-glass">● Crew Stress</span>
            <span className="legend-pill liquid-glass" style={{ opacity: 0.7 }}>● Spacecraft Anomaly</span>
            <span className="legend-pill liquid-glass" style={{ opacity: 0.9 }}>● Compound Risk</span>
          </div>

          <div className="events-list-wrapper mt-4">
            <span className="section-label">FLAGGED OVERLAP EVENTS</span>
            <motion.div 
              className="events-row overflow-x-auto scrollbar-hide pb-2 mt-2"
              style={{ display: 'flex', flexDirection: 'row', gap: '0.75rem', flexWrap: 'nowrap', alignItems: 'center' }}
              initial="hidden"
              animate="show"
              variants={{
                hidden: { opacity: 0 },
                show: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.4 } }
              }}
            >
              {sessionData && sessionData.flagged_events && sessionData.flagged_events.map((ev, idx) => (
                <motion.div 
                  key={idx} 
                  className="liquid-glass" 
                  style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '2rem', flexShrink: 0, minWidth: 'min-content', cursor: 'pointer' }}
                  onClick={() => handleSend(`Explain what happened on Day ${ev.day}`)}
                  variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <AlertTriangle style={{ color: 'hsla(var(--color-white), 0.7)', width: '14px', height: '14px' }} />
                  <span style={{ fontSize: '0.75rem', color: 'hsla(var(--color-white), 0.8)', whiteSpace: 'nowrap' }}>Day {ev.day} · Risk {ev.risk}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Right Chat Panel */}
        <motion.div 
          className={`dash-chat liquid-glass-strong ${activeTab === 'Mission AI' ? 'flex w-full' : 'hidden lg:flex'} flex-col w-full lg:w-[26%] p-5 rounded-3xl h-[600px] lg:h-auto`}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: 'easeOut' }}
        >
          <div className="chat-header">
            <div className="chat-title-row">
              <Zap size={16} style={{ color: 'hsla(var(--color-white), 0.6)' }} />
              <span>Mission AI</span>
            </div>
            <span className="chat-subtext">Ask anything about your mission data</span>
          </div>

          <div className="chat-messages scrollbar-hide overflow-y-auto max-h-[calc(100vh-320px)]">
            <AnimatePresence>
            {messages.map((m, i) => (
              m.role === 'ai' ? (
                <motion.div 
                  key={i} 
                  className="msg-ai liquid-glass-strong"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="msg-ai-label">neurora</span>
                  <div className="msg-ai-text" dangerouslySetInnerHTML={{ __html: m.content }}></div>
                </motion.div>
              ) : (
                <motion.div 
                  key={i} 
                  className="msg-user liquid-glass"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="msg-user-text">{m.content}</span>
                </motion.div>
              )
            ))}
            </AnimatePresence>
            {isTyping && (
              <div className="typing-indicator flex gap-1 items-center justify-start ml-2 mb-2 p-2">
                {[0, 1, 2].map((dot) => (
                  <motion.div 
                    key={dot}
                    className="typing-dot bg-white rounded-full w-2 h-2 opacity-50"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: dot * 0.1 }}
                  />
                ))}
              </div>
            )}
            {chatError && (
              <div className="liquid-glass-strong p-3 rounded-2xl flex items-center justify-between gap-2" style={{ color: 'hsla(var(--color-white), 0.7)', fontSize: '0.75rem', marginTop: 'auto' }}>
                <span className="flex items-center gap-2"><AlertTriangle size={14} /> {chatError}</span>
                <button className="panel-close-btn flex items-center" onClick={() => setChatError(null)}><RefreshCw size={14} /></button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div 
            className="suggested-queries scrollbar-hide pb-2"
            style={{ display: 'flex', flexDirection: 'row', gap: '0.5rem', overflowX: 'auto', flexWrap: 'nowrap', width: '100%' }}
          >
            <span className="query-pill liquid-glass" style={{ padding: '0.5rem 1rem', borderRadius: '2rem', flexShrink: 0, fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap', color: 'hsla(var(--color-white), 0.8)' }} onClick={() => handleSend(`What caused the Day ${sessionData ? sessionData.peak_risk_day : 34} spike?`)}>"What caused the Day {sessionData ? sessionData.peak_risk_day : 34} spike?"</span>
            <span className="query-pill liquid-glass" style={{ padding: '0.5rem 1rem', borderRadius: '2rem', flexShrink: 0, fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap', color: 'hsla(var(--color-white), 0.8)' }} onClick={() => handleSend("Compare crew vs spacecraft stress trends")}>"Compare trends"</span>
            <span className="query-pill liquid-glass" style={{ padding: '0.5rem 1rem', borderRadius: '2rem', flexShrink: 0, fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap', color: 'hsla(var(--color-white), 0.8)' }} onClick={() => handleSend("When is the highest compound risk window?")}>"When is risk highest?"</span>
          </div>

          <div className="chat-input-row liquid-glass">
            <input 
              type="text" 
              className="chat-input" 
              placeholder="Ask about mission data..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <motion.button 
              className="send-btn" 
              onClick={() => handleSend()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowRight size={16} />
            </motion.button>
          </div>
        </motion.div>
      </div>
      
      {/* Toast Notification */}
      <AnimatePresence>
        {exportToast && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            className="fixed bottom-6 right-6 z-50 liquid-glass-strong rounded-2xl p-4 flex items-center gap-3 text-white/90"
          >
            <CheckCircle className="text-white/70" size={20} />
            <span className="text-sm">Report exported successfully</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Archive({ onBack, onOpenDashboard, onExport }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMission, setSelectedMission] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState(null);
  const messagesEndRef = useRef(null);
  
  const filteredMissions = archiveMissions.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.id.includes(searchQuery)
  );

  const openAiModal = (mission, initialQuery = '') => {
    setSelectedMission(mission);
    setShowModal(true);
    setMessages([
      { role: 'ai', content: `Mission AI initialized for ${mission.name}. How can I assist you with this archive data?` }
    ]);
    if (initialQuery) {
      setTimeout(() => {
        handleSend(initialQuery);
      }, 500);
    }
  };

  const handleSend = async (text) => {
    const content = typeof text === 'string' ? text : inputValue;
    if (!content.trim()) return;
    
    setMessages(prev => [...prev, { role: 'user', content }]);
    setInputValue('');
    setIsTyping(true);
    setChatError(null);
    
    try {
      const response = await fetch('http://localhost:8000/archive/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mission_name: selectedMission.name,
          peak_risk: selectedMission.peakRisk,
          flagged_events: [], // Passing simplified for mockup mapping to backend
          message: content
        })
      });

      if (!response.ok) {
        throw new Error(response.status === 504 ? "Connection lost — retry?" : "Network error");
      }

      setIsTyping(false);
      let startedAi = false;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamDone = false;

      while (!streamDone) {
        const { value, done: doneReading } = await reader.read();
        streamDone = doneReading;
        if (value) {
          const chunkStr = decoder.decode(value, { stream: true });
          const lines = chunkStr.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
               const dataStr = line.slice(6);
               if (dataStr === '[DONE]') {
                 streamDone = true; break;
               }
               if (dataStr) {
                 if (!startedAi) {
                   setMessages(prev => [...prev, { role: 'ai', content: '' }]);
                   startedAi = true;
                 }
                 const actualText = dataStr.replace(/\\n/g, '\n');
                 setMessages(prev => {
                   const newMsgs = [...prev];
                   const lastIdx = newMsgs.length - 1;
                   newMsgs[lastIdx] = { ...newMsgs[lastIdx], content: newMsgs[lastIdx].content + actualText };
                   return newMsgs;
                 });
               }
            }
          }
        }
      }
    } catch(e) {
      setIsTyping(false);
      setChatError(e.message);
    }
  };
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="dashboard-container">
      {/* Top Navbar */}
      <div className="dash-navbar liquid-glass-strong">
        <div className="nav-left">
          <Orbit size={24} />
          <span className="font-semibold tracking-tighter" style={{ fontWeight: 600 }}>neurora</span>
          <div className="nav-divider"></div>
          <span className="section-label" style={{ margin: 0 }}>MISSION ARCHIVE</span>
          <div className="pulse-dot" style={{ animation: 'none', opacity: 0.6 }}></div>
        </div>
        <div className="nav-right">
          <button onClick={onBack} className="live-pill liquid-glass px-4 py-1.5 rounded-full text-white/80 hover:scale-105 transition-transform" style={{ border: 'none', cursor: 'pointer' }}>
            <span>Exit Archive</span>
            <X size={14} style={{ marginLeft: '0.5rem', opacity: 0.5 }} />
          </button>
        </div>
      </div>

      <div className="dash-body flex-col lg:flex-row">
         {/* Left Filter Sidebar */}
         <div className="archive-sidebar liquid-glass-strong hidden lg:flex">
            <div className="flex flex-col map-2" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span className="section-label">SEARCH MISSIONS</span>
              <div className="search-block liquid-glass">
                <Search size={16} style={{ color: 'hsla(var(--color-white), 0.3)' }} />
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Mission name, day, crew..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              <span className="section-label">RISK LEVEL</span>
              <div className="filter-group">
                <span className="filter-pill active">All Missions</span>
                <span className="filter-pill">Critical · 8–10</span>
                <span className="filter-pill">Elevated · 5–7</span>
                <span className="filter-pill">Nominal · 0–4</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              <span className="section-label">MISSION DURATION</span>
              <div className="filter-group">
                <span className="filter-pill active">All</span>
                <span className="filter-pill">Short · &lt;15 days</span>
                <span className="filter-pill">Long · 15+ days</span>
              </div>
            </div>

            <div className="archive-stats liquid-glass-strong mt-auto">
              <span className="section-label" style={{ marginBottom: '0.5rem', display: 'block' }}>ARCHIVE SUMMARY</span>
              <div className="archive-stat-row">
                <span className="metric-label">Total Missions</span>
                <span className="metric-value">7</span>
              </div>
              <div className="archive-stat-row">
                <span className="metric-label">Avg Peak Risk</span>
                <span className="metric-value">7.4</span>
              </div>
              <div className="archive-stat-row">
                <span className="metric-label">Total Mission Days</span>
                <span className="metric-value">198</span>
              </div>
              <div className="archive-stat-row">
                <span className="metric-label">Critical Events</span>
                <span className="metric-value">23</span>
              </div>
              <div className="card-summary" style={{ marginTop: '0.75rem', color: 'hsla(var(--color-white), 0.4)' }}>
                "Every mission teaches the next."
              </div>
            </div>
         </div>

         {/* Mobile Filters */}
         <div className="flex lg:hidden overflow-x-auto scrollbar-hide gap-2 px-4 py-3 liquid-glass-strong mx-4 mb-2 rounded-2xl items-center sticky top-0 z-20">
           <Search size={14} className="text-white/50 min-w-4" />
           <input type="text" className="bg-transparent border-none outline-none text-xs text-white min-w-[120px]" placeholder="Search..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
           <div className="w-[1px] h-4 bg-white/10 mx-1"></div>
           <span className="filter-pill active whitespace-nowrap">All</span>
           <span className="filter-pill whitespace-nowrap">Critical</span>
           <span className="filter-pill whitespace-nowrap">Elevated</span>
           <span className="filter-pill whitespace-nowrap">Nominal</span>
         </div>

         {/* Main Archive Grid */}
         <div className="archive-main">
            <div className="archive-grid-header">
               <div>
                 <span style={{ color: 'hsla(var(--color-white), 0.6)', fontSize: '0.875rem' }}>{filteredMissions.length} Missions Stored</span>
                 <span style={{ fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontSize: '0.75rem', color: 'hsla(var(--color-white), 0.4)', marginLeft: '0.5rem' }}>sorted by peak risk</span>
               </div>
               <div className="view-toggles liquid-glass rounded-full p-1">
                 <div className="view-toggle" style={{ background: 'rgba(255,255,255,0.05)' }}><LayoutGrid size={14}/> Grid</div>
                 <div className="view-toggle"><List size={14}/> List</div>
               </div>
            </div>

            <motion.div 
               className="cards-grid scrollbar-hide grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
               initial="hidden"
               animate="show"
               variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } }}
            >
               {filteredMissions.map((mission, idx) => (
                 <motion.div 
                    key={idx} 
                    className="mission-card liquid-glass-strong" 
                    onClick={() => setSelectedMission(mission)}
                    variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }}
                    transition={{ duration: 0.4 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                 >
                    <div className="card-top">
                      <div className="card-label liquid-glass">
                        Mission {mission.id} <Calendar size={12} style={{ marginLeft: '0.25rem' }}/>
                      </div>
                      <div className="risk-badge liquid-glass-strong">
                        Peak Risk · {mission.peakRisk}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="card-title">{mission.name}</h4>
                      <p className="card-summary">{mission.summary}</p>
                    </div>

                    <div className="card-metrics">
                      <div className="mini-metric liquid-glass">
                        <span className="mini-metric-val">{mission.duration} d</span>
                        <span className="mini-metric-lbl">Duration</span>
                      </div>
                      <div className="mini-metric liquid-glass">
                        <span className="mini-metric-val">CM · 4</span>
                        <span className="mini-metric-lbl">Crew</span>
                      </div>
                      <div className="mini-metric liquid-glass">
                        <span className="mini-metric-val">{mission.flags}</span>
                        <span className="mini-metric-lbl">Flagged</span>
                      </div>
                    </div>

                    <div className="sparkline-container">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={mission.sparkline}>
                           <Area type="monotone" dataKey="v" stroke="rgba(255,255,255,0.4)" fill="rgba(255,255,255,0.05)" strokeWidth={2} isAnimationActive={false} />
                         </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="card-actions">
                      <div className="action-link" onClick={() => setSelectedMission(mission)}>
                        View Full Report <ArrowRight size={14} />
                      </div>
                      <div className="ai-pill liquid-glass" onClick={(e) => { e.stopPropagation(); openAiModal(mission); }}>
                        <MessageSquare size={12} /> Ask AI
                      </div>
                    </div>
                 </motion.div>
               ))}
            </motion.div>
         </div>
      </div>

      {/* Slide-in Panel */}
      <AnimatePresence>
      {selectedMission && !showModal && (
        <>
          <motion.div className="panel-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setSelectedMission(null)}></motion.div>
          <motion.div 
            className="slide-panel liquid-glass-strong open w-full lg:w-[420px] rounded-none lg:rounded-l-[2rem]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div className="flex justify-between items-center" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button className="panel-back-btn liquid-glass" onClick={() => setSelectedMission(null)}>
                <ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} /> Back to Archive
              </button>
              <button className="panel-close-btn" onClick={() => setSelectedMission(null)}><X size={16}/></button>
            </div>
            
            <div>
              <h2 className="text-2xl font-medium text-white mt-2 mb-1" style={{ fontSize: '1.5rem', color: '#fff' }}>{selectedMission.name}</h2>
              <p className="card-summary" style={{ fontSize: '0.875rem', color: 'hsla(var(--color-white), 0.6)', whiteSpace: 'normal' }}>
                {selectedMission.summary}
              </p>
            </div>

            <div style={{ width: '100%', height: '1px', backgroundColor: 'hsla(var(--color-white), 0.1)' }}></div>

            <div className="detail-metrics-grid">
              <div className="detail-metric-card liquid-glass">
                <span className="mini-metric-val" style={{ fontSize: '1.5rem' }}>{selectedMission.peakRisk}</span>
                <span className="mini-metric-lbl">Peak Risk Score</span>
              </div>
              <div className="detail-metric-card liquid-glass">
                <span className="mini-metric-val" style={{ fontSize: '1.5rem' }}>{selectedMission.duration}</span>
                <span className="mini-metric-lbl">Total Mission Days</span>
              </div>
              <div className="detail-metric-card liquid-glass">
                <span className="mini-metric-val" style={{ fontSize: '1.5rem' }}>{selectedMission.flags}</span>
                <span className="mini-metric-lbl">Flagged Overlap Events</span>
              </div>
              <div className="detail-metric-card liquid-glass">
                <span className="mini-metric-val" style={{ fontSize: '1.5rem' }}>4.2</span>
                <span className="mini-metric-lbl">Avg Crew Stress Score</span>
              </div>
            </div>

            <div>
              <span className="section-label">RISK OVER MISSION</span>
              <div className="timeline-mini-wrapper mt-2">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={selectedMission.sparkline} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                     <Area type="monotone" dataKey="v" stroke="rgba(255,255,255,0.5)" fill="rgba(255,255,255,0.05)" strokeWidth={2} />
                     <Bar dataKey="v" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.4)" radius={[4, 4, 0, 0]} />
                   </AreaChart>
                 </ResponsiveContainer>
              </div>
            </div>

            <div>
              <span className="section-label">TOP FLAGGED EVENTS</span>
              <div className="top-event-row liquid-glass mt-2">
                <AlertTriangle size={16} style={{ color: 'hsla(var(--color-white), 0.8)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: 'hsla(var(--color-white), 0.8)', fontSize: '0.875rem' }}>Day 34</div>
                  <div style={{ color: 'hsla(var(--color-white), 0.5)', fontSize: '0.75rem' }}>Critical overlap detected</div>
                </div>
                <div className="risk-badge liquid-glass-strong">{selectedMission.peakRisk}</div>
              </div>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button className="panel-cta-btn liquid-glass-strong" onClick={onOpenDashboard}>
                <RotateCcw size={16} /> Reload in Dashboard
              </button>
              <button className="panel-cta-btn liquid-glass" onClick={() => openAiModal(selectedMission, `Tell me about ${selectedMission.name}'s most critical overlap event`)}>
                <MessageSquare size={16} /> Ask AI
              </button>
              <button className="panel-cta-btn liquid-glass" onClick={() => onExport({ type: 'archive', data: selectedMission })}>
                <Download size={16} /> Export Report
              </button>
            </div>
          </motion.div>
        </>
      )}
      </AnimatePresence>

      {/* Ask AI Modal */}
      <AnimatePresence>
      {showModal && selectedMission && (
        <motion.div className="modal-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowModal(false)}>
          <motion.div 
            className="ai-modal liquid-glass-strong" 
            onClick={(e) => e.stopPropagation()}
            initial={{scale: 0.95, opacity: 0}}
            animate={{scale: 1, opacity: 1}}
            exit={{scale: 0.95, opacity: 0}}
            transition={{duration: 0.25, ease: "easeOut"}}
          >
             <div className="chat-header pb-4" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', paddingBottom: '1rem' }}>
               <div>
                 <div className="chat-title-row">
                   <Zap size={16} style={{ color: 'hsla(var(--color-white), 0.6)' }} />
                   <span>Mission AI — {selectedMission.name}</span>
                 </div>
                 <span className="chat-subtext">Ask anything about this archived mission</span>
               </div>
               <button className="panel-close-btn" onClick={() => setShowModal(false)}><X size={16}/></button>
             </div>

             <div className="chat-messages scrollbar-hide" style={{ height: '300px', flex: 'none' }}>
                <AnimatePresence>
                {messages.map((m, i) => (
                  m.role === 'ai' ? (
                    <motion.div 
                      key={i} 
                      className="msg-ai liquid-glass-strong" 
                      style={{ maxWidth: '95%' }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="msg-ai-label">neurora</span>
                      <div className="msg-ai-text" dangerouslySetInnerHTML={{ __html: m.content }}></div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key={i} 
                      className="msg-user liquid-glass"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="msg-user-text">{m.content}</span>
                    </motion.div>
                  )
                ))}
                </AnimatePresence>
                {isTyping && (
                  <div className="typing-indicator flex gap-1 items-center justify-start ml-2 mb-2 p-2">
                    {[0, 1, 2].map(dot => (
                      <motion.div 
                        key={dot} 
                        className="typing-dot bg-white rounded-full w-2 h-2 opacity-50" 
                        animate={{y: [0, -6, 0]}} 
                        transition={{repeat: Infinity, duration: 0.6, delay: dot * 0.1}} 
                      />
                    ))}
                  </div>
                )}
                {chatError && (
                  <div className="liquid-glass-strong p-3 rounded-2xl flex items-center justify-between gap-2" style={{ color: 'hsla(var(--color-white), 0.7)', fontSize: '0.75rem', marginTop: 'auto' }}>
                    <span className="flex items-center gap-2"><AlertTriangle size={14} /> {chatError}</span>
                    <button className="panel-close-btn flex items-center" onClick={() => setChatError(null)}><RefreshCw size={14} /></button>
                  </div>
                )}
                <div ref={messagesEndRef} />
             </div>

             <div 
               className="suggested-queries scrollbar-hide pb-2"
               style={{ display: 'flex', flexDirection: 'row', gap: '0.5rem', overflowX: 'auto', flexWrap: 'nowrap', width: '100%' }}
             >
               <span className="query-pill liquid-glass" style={{ padding: '0.5rem 1rem', borderRadius: '2rem', flexShrink: 0, fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap', color: 'hsla(var(--color-white), 0.8)' }} onClick={() => handleSend(`Summarize the entire ${selectedMission.name} mission`)}>Summarize mission</span>
               <span className="query-pill liquid-glass" style={{ padding: '0.5rem 1rem', borderRadius: '2rem', flexShrink: 0, fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap', color: 'hsla(var(--color-white), 0.8)' }} onClick={() => handleSend("What were the physiological markers?")}>Physiological markers</span>
               <span className="query-pill liquid-glass" style={{ padding: '0.5rem 1rem', borderRadius: '2rem', flexShrink: 0, fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap', color: 'hsla(var(--color-white), 0.8)' }} onClick={() => handleSend("Compare with baseline")}>Compare with baseline</span>
             </div>

             <div className="chat-input-row liquid-glass mt-3" style={{ marginTop: '0.75rem' }}>
               <input 
                 type="text" 
                 className="chat-input" 
                 placeholder={`Ask about ${selectedMission.name}...`}
                 value={inputValue}
                 onChange={(e) => setInputValue(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleSend()}
               />
               <motion.button 
                 className="send-btn" 
                 onClick={() => handleSend()}
                 whileHover={{ scale: 1.05 }}
                 whileTap={{ scale: 0.95 }}
               >
                 <ArrowRight size={16} />
               </motion.button>
             </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

// --- PDF Renderer Component ---
function PdfExportRenderer({ payload, onComplete }) {
  const containerRef = useRef(null);
  const [dataReady, setDataReady] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState({ summary: 'Loading...', moments: 'Loading...', recommendations: 'Loading...' });

  const isArchive = payload.type === 'archive';
  const data = payload.data;
  const missionName = isArchive ? data.name : `Mission Day ${data.peak_risk_day || 34}`;
  const peakRisk = isArchive ? data.peakRisk : data.peak_risk;
  
  // AI Fetch Logic
  useEffect(() => {
    let isCancelled = false;
    async function fetchAiAndRender() {
      try {
        const fetchPrompt = async (prompt) => {
          const res = await fetch('http://localhost:8000/chat', { 
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              session_id: isArchive ? data.name : (data.session_id || 'active'),
              message: prompt,
              mode: 'dashboard'
            })
          });
          if (!res.ok) return "AI Analysis unavailable.";
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let fullStr = "";
          while(true) {
            const { value, done } = await reader.read();
            if (done) break;
            const chunkStr = decoder.decode(value, { stream: true });
            const lines = chunkStr.split('\\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                 const dataStr = line.slice(6);
                 if (dataStr === '[DONE]') break;
                 if (dataStr) fullStr += dataStr.replace(/\\\\n/g, '\\n');
              }
            }
          }
          return fullStr || "Analysis completed.";
        };

        const [summary, moments, recs] = await Promise.all([
          fetchPrompt(`Draft a one-paragraph executive summary of the mission risk profile.`),
          fetchPrompt(`Identify the top 3 critical moments where crew stress and spacecraft anomalies overlapped.`),
          fetchPrompt(`Provide 3 actionable recommendations for future missions based on this data.`)
        ]);

        if (!isCancelled) {
          setAiAnalysis({ summary, moments: moments, recommendations: recs });
          setDataReady(true);
        }
      } catch (e) {
         console.error(e);
         if (!isCancelled) {
            setAiAnalysis({ summary: "Failed to generate.", moments: "Failed to generate.", recommendations: "Failed to generate." });
            setDataReady(true);
         }
      }
    }
    
    fetchAiAndRender();
    return () => { isCancelled = true; };
  }, [data, isArchive]);

  // html2canvas + jsPDF execution
  useEffect(() => {
    if (dataReady && containerRef.current) {
      setTimeout(async () => {
        try {
          const pdf = new jsPDF('p', 'mm', 'a4');
          const pages = containerRef.current.children;
          
          for (let i = 0; i < pages.length; i++) {
            const canvas = await html2canvas(pages[i], { scale: 2, useCORS: true, backgroundColor: '#0a0a0a' });
            const imgData = canvas.toDataURL('image/png');
            if (i > 0) pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
          }
          
          pdf.save(`${missionName.replace(/ /g, '_')}_Report.pdf`);
          onComplete(true);
        } catch (e) {
          console.error(e);
          onComplete(false);
        }
      }, 500); 
    }
  }, [dataReady]);

  return (
    <div style={{ position: 'fixed', top: '-9999px', left: '-9999px', pointerEvents: 'none' }}>
      <div ref={containerRef} style={{ width: '794px' }}>
         {/* PAGE 1: Executive Summary */}
         <div style={{ width: '794px', height: '1123px', backgroundColor: '#0a0a0a', color: 'white', padding: '60px', boxSizing: 'border-box', position: 'relative' }}>
            <h1 style={{ fontSize: '32px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', marginBottom: '40px' }}>NEURORA MISSION INTELLIGENCE</h1>
            <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>{missionName}</h2>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '40px' }}>
               <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', flex: 1, borderRadius: '8px' }}>
                 <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>PEAK RISK</p>
                 <p style={{ fontSize: '32px' }}>{peakRisk}</p>
               </div>
               <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', flex: 1, borderRadius: '8px' }}>
                 <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>GENERATED</p>
                 <p style={{ fontSize: '24px' }}>{new Date().toLocaleDateString()}</p>
               </div>
            </div>
            <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Executive Summary</h3>
            <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'rgba(255,255,255,0.8)', whiteSpace: 'pre-wrap' }}>{aiAnalysis.summary}</p>
         </div>
         {/* PAGE 2: Critical Moments */}
         <div style={{ width: '794px', height: '1123px', backgroundColor: '#0a0a0a', color: 'white', padding: '60px', boxSizing: 'border-box' }}>
            <h3 style={{ fontSize: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', marginBottom: '30px' }}>Critical Event Analysis</h3>
            <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'rgba(255,255,255,0.8)', whiteSpace: 'pre-wrap' }}>{aiAnalysis.moments}</p>
         </div>
         {/* PAGE 3: Recommendations */}
         <div style={{ width: '794px', height: '1123px', backgroundColor: '#0a0a0a', color: 'white', padding: '60px', boxSizing: 'border-box' }}>
            <h3 style={{ fontSize: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', marginBottom: '30px' }}>Actionable Recommendations</h3>
            <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'rgba(255,255,255,0.8)', whiteSpace: 'pre-wrap' }}>{aiAnalysis.recommendations}</p>
         </div>
      </div>
    </div>
  );
}

export default App;
