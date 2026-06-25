import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';

const TARGETS = [
  { key: 'gemini', label: 'Copy for Gemini', color: 'text-blue-400 border-blue-500/30 hover:border-blue-500/60 hover:bg-blue-500/5' },
  { key: 'gpt',    label: 'Copy for GPT',    color: 'text-green-400 border-green-500/30 hover:border-green-500/60 hover:bg-green-500/5' },
  { key: 'claude', label: 'Copy for Claude', color: 'text-orange-400 border-orange-500/30 hover:border-orange-500/60 hover:bg-orange-500/5' },
];

function buildPromptText(output) {
  const parts = [];
  if (output.role) parts.push(`# ROLE\n${output.role}`);
  if (output.context) parts.push(`# CONTEXT\n${output.context}`);
  if (output.task) parts.push(`# TASK\n${output.task}`);
  if (output.constraints) parts.push(`# CONSTRAINTS\n${output.constraints}`);
  if (output.outputFormat) parts.push(`# OUTPUT FORMAT\n${output.outputFormat}`);
  return parts.join('\n\n');
}

export default function CopyButtons({ output }) {
  const [copied, setCopied] = useState(null);

  const handleCopy = useCallback((key) => {
    const text = buildPromptText(output);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }, [output]);

  return (
    <div className="flex flex-wrap gap-2">
      {TARGETS.map((t) => (
        <motion.button
          key={t.key}
          onClick={() => handleCopy(t.key)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all
            ${t.color} bg-transparent`}
        >
          {copied === t.key ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              {t.label}
            </>
          )}
        </motion.button>
      ))}
    </div>
  );
}
