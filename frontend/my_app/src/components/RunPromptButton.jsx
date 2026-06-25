import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = 'http://localhost:3001/api/run';

function buildPromptText(output) {
  const parts = [];
  if (output.role) parts.push(`# ROLE\n${output.role}`);
  if (output.context) parts.push(`# CONTEXT\n${output.context}`);
  if (output.task) parts.push(`# TASK\n${output.task}`);
  if (output.constraints) parts.push(`# CONSTRAINTS\n${output.constraints}`);
  if (output.outputFormat) parts.push(`# OUTPUT FORMAT\n${output.outputFormat}`);
  return parts.join('\n\n');
}

export default function RunPromptButton({ output }) {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setResult(null);
    setError(null);
    const start = Date.now();
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: buildPromptText(output) }),
      });
      const data = await res.json();
      const latency = Date.now() - start;
      setResult({ ...data, latency });
    } catch (e) {
      setError('Could not connect to backend. Ensure the server is running on port 3001.');
    } finally {
      setIsRunning(false);
    }
  }, [output, isRunning]);

  return (
    <div className="flex flex-col gap-3 pt-4 border-t border-[#e5e1de] dark:border-[#35302c]">
      <motion.button
        onClick={handleRun}
        disabled={isRunning}
        whileHover={!isRunning ? { scale: 1.02 } : {}}
        whileTap={!isRunning ? { scale: 0.97 } : {}}
        className="flex items-center justify-center gap-2 h-11 rounded-xl border border-primary/40 bg-primary/10 hover:bg-primary/20 text-primary font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isRunning ? (
          <>
            <span className="animate-spin text-base">⟳</span>
            Running on Gemini...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Run on Gemini
          </>
        )}
      </motion.button>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-400"
          >
            {error}
          </motion.div>
        )}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col gap-3 rounded-xl border border-[#35302c] bg-[#1a1818] p-4"
          >
            {/* Metrics row */}
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Model Used', value: result.model || 'Gemini 2.0 Flash' },
                { label: 'Latency', value: `${result.latency}ms` },
                { label: 'Tokens Used', value: result.tokensUsed ?? '—' },
                { label: 'Est. Cost', value: result.estimatedCost ?? '$0.001' },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-widest text-[#6b625a] font-semibold">{label}</span>
                  <span className="text-sm font-mono text-primary font-bold">{value}</span>
                </div>
              ))}
            </div>
            {/* Response */}
            <div className="border-t border-[#35302c] pt-3">
              <div className="text-[10px] uppercase tracking-widest text-[#6b625a] font-semibold mb-1.5">Response</div>
              <p className="text-[13px] text-[#c8c0ba] leading-relaxed whitespace-pre-wrap font-mono">
                {result.response || result.text || '—'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
