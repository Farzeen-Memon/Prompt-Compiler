import { motion } from 'framer-motion';

const MODEL_COLORS = {
  'GPT-4 Turbo': 'text-green-400',
  'Claude 3.5 Sonnet': 'text-orange-400',
  'Gemini 1.5 Pro': 'text-blue-400',
  'Llama 3 (70B)': 'text-purple-400',
};

function Pill({ label, value, highlight }) {
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono
      ${highlight
        ? 'border-primary/30 bg-primary/5 text-primary'
        : 'border-[#35302c] bg-[#1a1818] text-[#8a8280]'}`}
    >
      <span className="text-[#5a534e] font-sans font-semibold">{label}:</span>
      <span className={highlight ? 'text-primary font-bold' : 'text-[#c8c0ba]'}>{value}</span>
    </div>
  );
}

export default function OutputMetrics({ output, elapsed }) {
  if (!output) return null;
  const modelColor = MODEL_COLORS[output.model] || 'text-[#c8c0ba]';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-wrap gap-1.5 pt-2"
    >
      <Pill label="Tokens" value={`~${output.tokenCount ?? 0}`} highlight />
      {elapsed && <Pill label="Compiled" value={elapsed} />}
      <Pill label="Model" value={output.model ?? '—'} />
      <Pill label="Tone" value={output.tone ?? '—'} />
      <Pill label="Mode" value={output.mode ?? '—'} />
      <Pill label="Pipeline" value={output.modelHint ?? 'Agentic'} />
      <Pill label="Compiler" value="v1.0.0" />
    </motion.div>
  );
}
