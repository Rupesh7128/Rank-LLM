
import React, { useState, useEffect, useRef } from 'react';
import { AnalysisStatus, AuditFormData, AnalysisResult } from './types';
import { analyzeBrandPresence } from './services/geminiService';
import AuditForm from './components/AuditForm';
import Dashboard from './components/Dashboard';
import ClientLogin from './components/ClientLogin';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isClientView, setIsClientView] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  
  // Loading state visualization
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Check for client link on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const clientMode = params.get('client');
    if (clientMode) {
      setIsClientView(true);
      setStatus(AnalysisStatus.LOCKED);
    }
  }, []);

  useEffect(() => {
    if (status === AnalysisStatus.ANALYZING) {
      const actions = [
        "Initializing GEO Protocol...",
        "Resolving DNS entries...",
        "Connecting to Knowledge Graph API...",
        "Simulating User Query: 'Best [Industry] solutions'...",
        "Intercepting LLM neural activation patterns...",
        "Analyzing competitor semantic density...",
        "Querying Perplexity.ai index simulation...",
        "Calculating Sentiment Vectors...",
        "Checking Reddit/Quora community signals...",
        "Synthesizing Makeover Plan...",
        "Finalizing Strategic Roadmap..."
      ];
      
      let delay = 0;
      actions.forEach((action, index) => {
        delay += Math.random() * 800 + 500;
        setTimeout(() => {
          setLogs(prev => [...prev, `> ${action}`]);
          if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: "smooth" });
          }
        }, delay);
      });
    } else {
      setLogs([]);
    }
  }, [status]);

  const handleAuditSubmit = async (formData: AuditFormData) => {
    setStatus(AnalysisStatus.ANALYZING);
    setError(null);

    try {
      const analysis = await analyzeBrandPresence(
        formData.brandName,
        formData.websiteUrl,
        formData.industry,
        formData.competitors,
        formData.description
      );
      setResult(analysis);
      setStatus(AnalysisStatus.COMPLETE);
      
      localStorage.setItem('demo_latest_result', JSON.stringify(analysis));
      
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleReset = () => {
    setStatus(AnalysisStatus.IDLE);
    setResult(null);
    setError(null);
    setIsClientView(false);
    window.history.pushState({}, '', window.location.pathname);
  };

  const handleClientLogin = (password: string) => {
    if (password.length >= 4) {
       const savedResult = localStorage.getItem('demo_latest_result');
       
       if (savedResult) {
         setResult(JSON.parse(savedResult));
         setStatus(AnalysisStatus.COMPLETE);
       } else if (result) {
         setStatus(AnalysisStatus.COMPLETE);
       } else {
         setLoginError("Demo session expired. Please create a new audit.");
       }
    } else {
      setLoginError("Invalid Access Key");
    }
  };

  if (status === AnalysisStatus.LOCKED) {
    return <ClientLogin brandName={result?.brandName || ""} onLogin={handleClientLogin} error={loginError} />;
  }

  return (
    <div className="min-h-screen bg-black text-zinc-200 selection:bg-white selection:text-black pb-20 print:pb-0 print:bg-white print:text-black">
      {/* Navbar */}
      <header className="border-b border-zinc-900 bg-black/80 backdrop-blur-md sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border border-white bg-black flex items-center justify-center">
              <div className="w-2 h-2 bg-white"></div>
            </div>
            <h1 className="text-lg font-bold text-white tracking-widest uppercase">RankAI</h1>
          </div>
          <div className="flex gap-6 text-xs uppercase tracking-widest text-zinc-500">
             <span>v2.0.1</span>
             <span className="text-zinc-300">System Operational</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-16 print:pt-0 print:max-w-none">
        
        {status === AnalysisStatus.IDLE && (
          <div className="animate-fade-in">
             <div className="text-center mb-20 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 border border-zinc-800 bg-zinc-950 mb-8">
                  <span className="w-1.5 h-1.5 bg-white animate-pulse"></span>
                  <span className="text-[10px] text-zinc-400 uppercase tracking-widest">Generative Engine Optimization</span>
                </div>
                <h1 className="text-5xl sm:text-7xl font-bold text-white tracking-tighter mb-8">
                  VISIBLE IN THE <br/>
                  <span className="text-zinc-600">MACHINE MIND.</span>
                </h1>
                <p className="text-lg text-zinc-400 font-light max-w-2xl mx-auto leading-relaxed">
                  Analyze how Large Language Models perceive your entity. 
                  We simulate high-intent queries to reverse-engineer the AI visibility algorithm.
                </p>
             </div>
             <AuditForm onSubmit={handleAuditSubmit} isLoading={false} />
          </div>
        )}

        {status === AnalysisStatus.ANALYZING && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-2xl mx-auto w-full">
            <div className="w-full bg-black border border-zinc-800 p-1 rounded-lg shadow-2xl">
               <div className="bg-zinc-900/50 border-b border-zinc-800 px-4 py-2 flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20"></div>
               </div>
               <div className="p-6 h-80 overflow-y-auto font-mono text-xs md:text-sm space-y-2 scrollbar-hide">
                  {logs.map((log, i) => (
                    <div key={i} className="text-zinc-400 border-l-2 border-zinc-800 pl-3 animate-fade-in">
                      <span className="text-green-500 mr-2">➜</span>
                      {log}
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                  <div className="animate-pulse text-zinc-600 pt-2">_</div>
               </div>
            </div>
            <p className="text-zinc-500 text-xs font-mono mt-6 uppercase tracking-widest">
               Processing Neural Simulation...
            </p>
          </div>
        )}

        {status === AnalysisStatus.ERROR && (
          <div className="max-w-lg mx-auto bg-zinc-950 border border-zinc-800 p-8 text-center">
            <div className="text-white text-4xl mb-4">×</div>
            <h3 className="text-lg font-medium text-white mb-2 uppercase tracking-widest">Sequence Failed</h3>
            <p className="text-zinc-500 mb-8 font-mono text-sm">{error}</p>
            <button 
              onClick={handleReset}
              className="border border-white text-white px-8 py-3 hover:bg-white hover:text-black transition-colors uppercase tracking-widest text-xs"
            >
              Re-initialize
            </button>
          </div>
        )}

        {status === AnalysisStatus.COMPLETE && result && (
          <Dashboard data={result} onReset={handleReset} isClientView={isClientView} />
        )}

      </main>
    </div>
  );
};

export default App;
