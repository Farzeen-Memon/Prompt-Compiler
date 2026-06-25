import { motion } from 'framer-motion';

const CONFIGS = [
  {
    id: 'creative', name: 'Creative', desc: 'Narrative-focused with rich contextual framing',
    color: 'text-purple-400', border: 'border-purple-500/25', activeBorder: 'border-purple-500',
    bg: 'bg-purple-500/5', activeBg: 'bg-purple-500/10',
  },
  {
    id: 'technical', name: 'Technical', desc: 'Precise, schema-driven with strict output specs',
    color: 'text-blue-400', border: 'border-blue-500/25', activeBorder: 'border-blue-500',
    bg: 'bg-blue-500/5', activeBg: 'bg-blue-500/10',
  },
  {
    id: 'concise', name: 'Concise', desc: 'Token-efficient minimal prompt structure',
    color: 'text-teal-400', border: 'border-teal-500/25', activeBorder: 'border-teal-500',
    bg: 'bg-teal-500/5', activeBg: 'bg-teal-500/10',
  },
];

export function buildVariants(output) {
  const base = output.tokenCount || 120;
  return [
    {
      role: output.role,
      context: `[Creative Mode] ${output.context || ''} Lean into storytelling, metaphor, and emotional resonance to maximize impact.`,
      task: output.task,
      constraints: output.constraints,
      outputFormat: output.outputFormat,
      tokens: Math.round(base * 1.18),
      quality: Math.min(10, (output.quality?.clarity || 7) + 1),
    },
    {
      role: output.role,
      context: output.context,
      task: `${output.task || ''}\n\nReturn output as structured JSON with clearly named fields.`,
      constraints: output.constraints,
      outputFormat: 'Strict JSON schema with typed fields.',
      tokens: Math.round(base * 1.06),
      quality: output.quality?.clarity || 8,
    },
    {
      role: output.role,
      context: '',
      task: output.task,
      constraints: `• Tone: concise • Max 150 words • Skip preamble`,
      outputFormat: 'Plain text, no headers.',
      tokens: Math.round(base * 0.68),
      quality: Math.max(5, (output.quality?.clarity || 7) - 1),
    },
  ];
}

export default function VariantSelector({ output, activeVariant, onSelectVariant }) {
  const variants = buildVariants(output);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-2 pt-4 border-t border-[#e5e1de] dark:border-[#35302c]"
    >
      <div className="text-primary font-bold text-sm uppercase tracking-wider">Prompt Variants</div>
      <div className="grid grid-cols-3 gap-2">
        {CONFIGS.map((cfg, i) => {
          const isActive = activeVariant === i;
          const v = variants[i];
          return (
            <motion.button
              key={cfg.id}
              onClick={() => onSelectVariant(isActive ? null : i, isActive ? null : v)}
              whileHover={{ scale: 1.025 }}
              whileTap={{ scale: 0.97 }}
              className={`text-left p-3 rounded-lg border transition-all duration-200 cursor-pointer
                ${isActive
                  ? `${cfg.activeBorder} ${cfg.activeBg} ring-1 ring-inset ${cfg.activeBorder}`
                  : `${cfg.border} ${cfg.bg} hover:brightness-110`
                }`}
            >
              <div className={`text-[13px] font-bold ${cfg.color} mb-1`}>{cfg.name}</div>
              <div className="text-[11px] text-[#6b625a] leading-snug mb-2">{cfg.desc}</div>
              <div className="flex gap-2 text-[10px] font-mono text-[#b3aaa2]">
                <span>~{v.tokens} tok</span>
                <span className={cfg.color}>★ {v.quality}/10</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
