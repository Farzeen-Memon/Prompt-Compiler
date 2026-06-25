import { useState, useEffect, useCallback, useRef } from 'react';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';
import { analyzePrompt, formatPromptAsText } from './services/mockPromptService';
import HeroSection from './components/HeroSection';
import PipelineStepper from './components/PipelineStepper';
import PromptComparison from './components/PromptComparison';
import VariantSelector from './components/VariantSelector';
import TokenMetrics from './components/TokenMetrics';
import QualityAnalysis from './components/QualityAnalysis';
import RunPromptButton from './components/RunPromptButton';
import PromptHistory from './components/PromptHistory';
import ReplayModal from './components/ReplayModal';
import OutputMetrics from './components/OutputMetrics';

const MODELS = [
  { value: 'GPT-4 Turbo', label: 'GPT-4 Turbo' },
  { value: 'Claude 3.5 Sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'Gemini 1.5 Pro', label: 'Gemini 1.5 Pro' },
  { value: 'Llama 3 (70B)', label: 'Llama 3 (70B)' },
];
const TONES = [
  { value: 'professional', label: 'Professional & Direct' },
  { value: 'creative', label: 'Creative & Narrative' },
  { value: 'technical', label: 'Technical & Precise' },
  { value: 'academic', label: 'Academic & Analytical' },
];
const MODES = [
  { id: 'beginner', label: 'Beginner', desc: 'Simple prompts' },
  { id: 'developer', label: 'Developer', desc: 'Structured outputs' },
  { id: 'research', label: 'Research', desc: 'Chain-of-thought' },
];
const PIPELINE_STEPS = 6;

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(e) { return { hasError: true, error: e }; }
  render() {
    if (this.state.hasError) return (
      <div className="min-h-screen flex flex-col items-center justify-center p-10 text-center bg-[#141414]">
        <h1 className="text-2xl font-black text-primary mb-4">Something went wrong.</h1>
        <pre className="text-xs bg-red-900/20 p-4 rounded mb-6 text-red-400">{this.state.error?.message}</pre>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-primary text-white font-bold rounded-lg">Reload</button>
      </div>
    );
    return this.props.children;
  }
}

function PromptaLogo() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
      <path d="M12 4L4 18H20L12 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M2 12H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{opacity:0.4}}/>
      <path d="M14 10L22 7" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M15 13L22 13" stroke="#8b5cf6" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M14 16L22 19" stroke="#14b8a6" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function OutputBlock({ label, children, highlight = false }) {
  const content = (c) => {
    if (c == null) return '';
    if (typeof c === 'object' && !React.isValidElement(c) && !Array.isArray(c)) {
      try { return JSON.stringify(c, null, 2); } catch { return '[Object]'; }
    }
    return c;
  };
  return (
    <div className="output-section">
      {highlight ? (
        <div className="p-4 rounded-lg bg-[#f8f7f6] dark:bg-[#24211e] border-l-4 border-primary">
          <div className="text-primary font-bold mb-1.5 text-[18px]"># {label}</div>
          <div className="text-[#3d3530] dark:text-[#e0d8d2] text-[17px] leading-relaxed whitespace-pre-wrap">{content(children)}</div>
        </div>
      ) : (
        <div>
          <div className="text-primary font-bold mb-1.5 text-[18px]"># {label}</div>
          <div className="text-[#4f4640] dark:text-[#c8c0ba] text-[17px] leading-relaxed whitespace-pre-wrap">{content(children)}</div>
        </div>
      )}
    </div>
  );
}

function StyledSelect({ label, id, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[#161412] dark:text-white text-sm font-medium">{label}</label>
      <div className="relative">
        <select id={id} value={value} onChange={e => onChange(e.target.value)}
          className="w-full rounded-lg text-[#161412] dark:text-white focus:outline-none focus:ring-2 focus:ring-primary border border-[#e5e1de] dark:border-[#4f4640] bg-white dark:bg-[#1c1c1c] h-12 px-4 pr-10 text-sm cursor-pointer transition-colors">
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#b3aaa2] text-xs">▾</span>
      </div>
    </div>
  );
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem('prompta-history') || '[]'); } catch { return []; }
}
function saveHistory(h) {
  try { localStorage.setItem('prompta-history', JSON.stringify(h.slice(0, 50))); } catch {}
}

function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('prompta-theme') !== 'light');
  const [rawPrompt, setRawPrompt] = useState('');
  const [model, setModel] = useState('GPT-4 Turbo');
  const [tone, setTone] = useState('professional');
  const [mode, setMode] = useState('developer');
  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState(null);
  const [compiledAt, setCompiledAt] = useState(null);
  const [elapsed, setElapsed] = useState('');
  const [isFallback, setIsFallback] = useState(false);

  // Pipeline
  const [pipelineStep, setPipelineStep] = useState(0);
  const [pipelineDone, setPipelineDone] = useState(false);

  // Variants
  const [activeVariant, setActiveVariant] = useState(null);
  const [variantOutput, setVariantOutput] = useState(null);

  // History
  const [history, setHistory] = useState(loadHistory);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [compareItem, setCompareItem] = useState(null);

  // Voice
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    isDark ? root.classList.add('dark') : root.classList.remove('dark');
    localStorage.setItem('prompta-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    if (!compiledAt) return;
    const tick = () => {
      const diff = Math.floor((Date.now() - compiledAt) / 1000);
      if (diff < 60) setElapsed(`${diff}s ago`);
      else if (diff < 3600) setElapsed(`${Math.floor(diff / 60)}m ago`);
      else setElapsed(`${Math.floor(diff / 3600)}h ago`);
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [compiledAt]);

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice not supported. Use Chrome/Edge.'); return; }
    if (isListening) {
      if (recognitionRef.current) { recognitionRef.current._stop = true; recognitionRef.current.stop(); }
      setIsListening(false); setInterimText(''); return;
    }
    const r = new SR();
    r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
    recognitionRef.current = r;
    r.onstart = () => setIsListening(true);
    r.onend = () => {
      if (recognitionRef.current && !recognitionRef.current._stop) {
        try { r.start(); } catch { setIsListening(false); }
      } else { setIsListening(false); setInterimText(''); }
    };
    r.onerror = e => { if (e.error !== 'no-speech') { setIsListening(false); setInterimText(''); } };
    r.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) { setRawPrompt(p => p ? p + ' ' + e.results[i][0].transcript : e.results[i][0].transcript); setInterimText(''); }
        else interim += e.results[i][0].transcript;
      }
      if (interim) setInterimText(interim);
    };
    r._stop = false; r.start();
  }, [isListening]);

  useEffect(() => () => { if (recognitionRef.current) { recognitionRef.current._stop = true; recognitionRef.current.stop(); } }, []);

  const handleGenerate = useCallback(async () => {
    if (!rawPrompt.trim() || isLoading) return;
    setIsLoading(true); setOutput(null); setIsFallback(false);
    setActiveVariant(null); setVariantOutput(null);
    setPipelineDone(false); setPipelineStep(0);

    // Simulate pipeline steps while API runs
    const stepTimers = [500, 1200, 2100, 3000].map((delay, i) =>
      setTimeout(() => setPipelineStep(i + 1), delay)
    );

    try {
      const result = await analyzePrompt(rawPrompt, model, tone, mode);
      stepTimers.forEach(clearTimeout);
      if (result._isFallback) setIsFallback(true);
      setOutput(result);
      setPipelineStep(PIPELINE_STEPS - 1);
      setPipelineDone(true);
      setCompiledAt(Date.now()); setElapsed('just now');

      // Save to history
      const entry = {
        id: Date.now().toString(),
        title: rawPrompt.slice(0, 80),
        timestamp: Date.now(),
        rawPrompt, model, tone, mode,
        output: result,
        quality: result.quality?.clarity ?? null,
      };
      setHistory(prev => { const next = [entry, ...prev]; saveHistory(next); return next; });
    } finally {
      setIsLoading(false);
    }
  }, [rawPrompt, model, tone, mode, isLoading]);

  const handleRestore = useCallback((item) => {
    setRawPrompt(item.rawPrompt);
    setModel(item.model); setTone(item.tone); setMode(item.mode);
    setOutput(item.output); setPipelineDone(true);
    setActiveVariant(null); setVariantOutput(null);
    setIsHistoryOpen(false);
  }, []);

  const handleReplay = useCallback((item) => {
    setRawPrompt(item.rawPrompt);
    setModel(item.model); setTone(item.tone); setMode(item.mode);
    setIsHistoryOpen(false);
    setTimeout(() => handleGenerate(), 100);
  }, [handleGenerate]);

  const displayOutput = variantOutput || output;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f7f6] dark:bg-[#141414] text-[#161412] dark:text-[#EAEAEA] transition-colors duration-200">

      <PromptHistory
        history={history}
        isOpen={isHistoryOpen}
        onToggle={() => setIsHistoryOpen(o => !o)}
        onRestore={handleRestore}
        onReplay={handleReplay}
        onCompare={(item) => setCompareItem(item)}
      />

      <ReplayModal item={compareItem} onClose={() => setCompareItem(null)} />

      {/* Header */}
      <header className="flex items-center justify-between px-6 lg:px-10 py-4 border-b border-[#e5e1de] dark:border-[#35302c] bg-[#f8f7f6] dark:bg-[#141414] sticky top-0 z-30 transition-colors">
        <div className="flex items-center gap-3">
          <div className="text-primary"><PromptaLogo /></div>
          <h2 className="text-[#161412] dark:text-white text-xl font-bold tracking-tight">Prompta</h2>
        </div>
        <button onClick={() => setIsDark(d => !d)} className="w-9 h-9 rounded-lg border border-[#e5e1de] dark:border-[#35302c] flex items-center justify-center text-[#6b625a] dark:text-[#b3aaa2] hover:text-primary transition-colors text-base">
          {isDark ? '☀' : '☾'}
        </button>
      </header>

      <HeroSection />

      {/* Pipeline (always visible when loading or done) */}
      <AnimatePresence>
        {(isLoading || pipelineDone) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-6 lg:px-10 py-2 border-b border-[#e5e1de] dark:border-[#35302c]"
          >
            <PipelineStepper currentStep={pipelineStep} isLoading={isLoading} isDone={pipelineDone && !isLoading} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main */}
      <main className="flex-1 flex flex-col md:flex-row w-full px-6 lg:px-10 py-5 gap-10">

        {/* LEFT: Input */}
        <section className="flex-1 flex flex-col gap-6 md:w-1/2">
          <div className="flex flex-col gap-2">
            <h1 className="text-[#161412] dark:text-white text-3xl font-black leading-tight tracking-tight">
              Write better prompts.
            </h1>
            <p className="text-[#6b625a] dark:text-[#b3aaa2] text-base">
              Describe your task. Prompta will structure it for optimal AI performance.
            </p>
          </div>

          {/* Mode */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold uppercase tracking-wider text-primary">Complexity Mode</label>
            <div className="flex bg-[#e5e1de] dark:bg-[#24211e] p-1 rounded-xl">
              {MODES.map(m => (
                <button key={m.id} onClick={() => setMode(m.id)}
                  className={`flex-1 flex flex-col items-center py-1.5 rounded-lg transition-all ${mode === m.id
                    ? 'bg-white dark:bg-[#35302c] shadow text-[#161412] dark:text-white'
                    : 'text-[#6b625a] dark:text-[#b3aaa2] hover:text-[#161412] dark:hover:text-white'}`}>
                  <span className="font-bold text-[15px]">{m.label}</span>
                  <span className="text-[11px] uppercase tracking-wider opacity-70">{m.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Textarea */}
          <div className="flex flex-col gap-2">
            <label htmlFor="objective-input" className="text-sm font-semibold uppercase tracking-wider text-primary">Your Objective</label>
            <div className="relative">
              <textarea id="objective-input" value={rawPrompt} onChange={e => setRawPrompt(e.target.value)}
                onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleGenerate(); }}
                placeholder="Act as a senior copywriter to draft a landing page for a SaaS startup..."
                className="font-mono w-full resize-none rounded-xl text-[#161412] dark:text-[#EAEAEA] focus:outline-none focus:ring-2 focus:ring-primary border border-[#e5e1de] dark:border-[#4f4640] bg-white dark:bg-[#1c1c1c] min-h-[280px] placeholder:text-[#b3aaa2]/60 p-5 pb-14 text-[16px] leading-relaxed transition-all shadow-sm"
                style={{ fontFamily: '"JetBrains Mono", monospace' }}
              />
              <button id="mic-btn" type="button" onClick={startListening}
                className={`absolute bottom-4 right-4 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-[#e5e1de] dark:bg-[#35302c] text-[#6b625a] hover:text-primary'}`}>
                {isListening ? '■ Listening...' : '🎤 Speak'}
              </button>
            </div>
            {interimText && (
              <div className="px-3 py-2 rounded-lg bg-primary/5 border border-primary/20 text-sm text-[#6b625a] dark:text-[#b3aaa2] italic">
                {interimText}
              </div>
            )}
            <div className="flex justify-between text-xs text-[#b3aaa2]">
              <span>{rawPrompt.length > 0 ? `${rawPrompt.length} chars · ~${Math.round(rawPrompt.length / 3.8)} tokens` : 'Start typing or speak'}</span>
              <span>⌘/Ctrl+Enter to generate</span>
            </div>
          </div>

          {/* Selectors */}
          <div className="grid grid-cols-2 gap-4">
            <StyledSelect id="model-select" label="Model Selection" value={model} onChange={setModel} options={MODELS} />
            <StyledSelect id="tone-select" label="Tone & Style" value={tone} onChange={setTone} options={TONES} />
          </div>

          {/* Generate */}
          <motion.button id="generate-btn" onClick={handleGenerate}
            disabled={!rawPrompt.trim() || isLoading}
            whileHover={!isLoading ? { scale: 1.01 } : {}}
            whileTap={!isLoading ? { scale: 0.98 } : {}}
            className="flex items-center justify-center gap-2.5 rounded-xl h-14 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-lg transition-all shadow-lg shadow-primary/20">
            {isLoading ? <><span className="spin text-xl">⟳</span> Compiling Prompt...</> : <>▶ Generate Structured Prompt</>}
          </motion.button>
        </section>

        {/* RIGHT: Output */}
        <section className="flex-1 flex flex-col gap-4 min-w-0 md:w-1/2">
          <div className="flex flex-col gap-2 px-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">Structured Prompt</h3>
              {isFallback && (
                <span className="px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400 text-[10px] font-bold border border-yellow-300 dark:border-yellow-700">
                  ⚠ Fallback Mode
                </span>
              )}
            </div>
            {output && (
              <VariantSelector
                output={output}
                activeVariant={activeVariant}
                onSelectVariant={(idx, v) => { setActiveVariant(idx); setVariantOutput(v); }}
              />
            )}
          </div>

          {/* Output Card */}
          <div className="flex-1 rounded-xl bg-white dark:bg-[#1c1c1c] border border-[#e5e1de] dark:border-[#35302c] shadow-xl p-6 flex flex-col gap-5 relative overflow-hidden min-h-[480px]">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]/40" />
            </div>

            {/* Loading skeleton */}
            {isLoading && (
              <div className="flex flex-col gap-5 animate-pulse">
                {['ROLE','CONTEXT','TASK','CONSTRAINTS'].map(l => (
                  <div key={l}>
                    <div className="text-primary font-bold mb-2 font-mono text-[15px]"># {l}</div>
                    {[1,2].map(i => <div key={i} className="h-3.5 rounded mb-2 skeleton" style={{width: i===2 ? '60%' : '85%'}} />)}
                  </div>
                ))}
              </div>
            )}

            {/* Empty placeholder */}
            {!isLoading && !output && (
              <div className="h-full flex flex-col gap-5 opacity-25 pointer-events-none select-none">
                {['ROLE','CONTEXT','TASK','CONSTRAINTS'].map(l => (
                  <div key={l}>
                    <div className="text-primary font-bold mb-1"># {l}</div>
                    <div className="text-[#4f4640] dark:text-[#c8c0ba]">Your structured prompt will appear here...</div>
                  </div>
                ))}
              </div>
            )}

            {/* Generated output */}
            {!isLoading && displayOutput && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-5 font-mono text-[16px] leading-relaxed" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                {displayOutput.role && (
                  <OutputBlock label="ROLE" highlight>
                    {displayOutput.role}
                    {displayOutput.modelHint && <div className="mt-2 text-xs text-[#b3aaa2] italic border-t border-primary/20 pt-2">💡 {displayOutput.modelHint}</div>}
                  </OutputBlock>
                )}
                {displayOutput.context && <OutputBlock label="CONTEXT">{displayOutput.context}</OutputBlock>}
                <OutputBlock label="TASK">{displayOutput.task}</OutputBlock>
                <OutputBlock label="CONSTRAINTS">{displayOutput.constraints}</OutputBlock>
                <OutputBlock label="OUTPUT FORMAT">{displayOutput.outputFormat}</OutputBlock>
              </motion.div>
            )}

            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Output Metrics pills */}
          {output && <OutputMetrics output={displayOutput} elapsed={elapsed} />}

          {/* Extended sections — only when output exists */}
          {output && (
            <div className="flex flex-col gap-0 rounded-xl bg-white dark:bg-[#1c1c1c] border border-[#e5e1de] dark:border-[#35302c] shadow-xl p-6 gap-6">

              {/* Before / After */}
              <PromptComparison rawPrompt={rawPrompt} output={output} />



              {/* Token Metrics */}
              <TokenMetrics rawPrompt={rawPrompt} output={output} />

              {/* Quality Analysis */}
              {output.quality && <QualityAnalysis quality={output.quality} />}

              {/* Run on Gemini */}
              <RunPromptButton output={displayOutput} />
            </div>
          )}
        </section>
      </main>

      <footer className="px-6 lg:px-10 py-5 border-t border-[#e5e1de] dark:border-[#35302c] text-center">
        <p className="text-[#b3aaa2] text-xs">© 2025 Prompta Workspace · The professional standard for prompt engineering.</p>
      </footer>
    </div>
  );
}

export default function AppWithErrorBoundary() {
  return <ErrorBoundary><App /></ErrorBoundary>;
}
