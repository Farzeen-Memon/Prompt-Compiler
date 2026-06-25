import { motion, AnimatePresence } from 'framer-motion';

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1">
      <div className="text-[10px] font-bold uppercase tracking-widest text-[#5a534e]">{label}</div>
      <p className="text-[13px] text-[#c8c0ba] font-mono leading-relaxed whitespace-pre-wrap">{value}</p>
    </div>
  );
}

export default function ReplayModal({ item, onClose }) {
  if (!item) return null;
  const o = item.output || {};
  const optimizedText = [
    o.role && `# ROLE\n${o.role}`,
    o.context && `# CONTEXT\n${o.context}`,
    o.task && `# TASK\n${o.task}`,
    o.constraints && `# CONSTRAINTS\n${o.constraints}`,
    o.outputFormat && `# OUTPUT FORMAT\n${o.outputFormat}`,
  ].filter(Boolean).join('\n\n');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl border border-[#35302c] bg-[#161616] shadow-2xl"
        >
          {/* Header */}
          <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b border-[#35302c] bg-[#161616] z-10">
            <div className="flex items-center gap-2">
              <span className="text-primary font-bold text-sm uppercase tracking-wider">Compare Prompt</span>
              <span className="text-[10px] text-[#5a534e] font-mono">
                {new Date(item.timestamp).toLocaleString()}
              </span>
            </div>
            <button onClick={onClose} className="text-[#6b625a] hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap gap-4 px-5 py-3 border-b border-[#35302c]">
            {[
              { label: 'Model', value: item.model },
              { label: 'Tone', value: item.tone },
              { label: 'Mode', value: item.mode },
              { label: 'Tokens', value: o.tokenCount ? `~${o.tokenCount}` : null },
              { label: 'Quality', value: item.quality ? `${item.quality}/10` : null },
            ].filter(m => m.value).map(({ label, value }) => (
              <div key={label} className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-[#5a534e] font-semibold">{label}</span>
                <span className="text-sm font-mono text-primary font-bold">{value}</span>
              </div>
            ))}
          </div>

          {/* Side by side comparison */}
          <div className="grid grid-cols-2 gap-0 divide-x divide-[#35302c]">
            <div className="p-5 flex flex-col gap-3">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#6b625a]">Original Prompt</div>
              <p className="text-[12px] text-[#8a8280] font-mono leading-relaxed">{item.rawPrompt}</p>
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div className="text-[11px] font-bold uppercase tracking-widest text-primary">Optimized Prompt</div>
              <p className="text-[12px] text-[#c8c0ba] font-mono leading-relaxed whitespace-pre-wrap">{optimizedText}</p>
            </div>
          </div>

          {/* Suggestions if any */}
          {o.quality?.suggestions?.length > 0 && (
            <div className="px-5 pb-5 border-t border-[#35302c] pt-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#5a534e] mb-2">
                Optimization Suggestions (from this run)
              </div>
              <ul className="flex flex-col gap-1.5">
                {o.quality.suggestions.map((s, i) => (
                  <li key={i} className="flex gap-2 text-[12px] text-[#c8c0ba]">
                    <span className="text-primary">•</span>{String(s)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
