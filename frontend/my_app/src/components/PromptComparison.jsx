import { motion } from 'framer-motion';

const CHANGES = [
  'Added Expert Persona',
  'Added Context',
  'Added Constraints',
  'Added Output Format',
  'Improved Specificity',
];

export default function PromptComparison({ rawPrompt, output }) {
  const optimizedText = [
    output.role && `# ROLE\n${output.role}`,
    output.context && `# CONTEXT\n${output.context}`,
    output.task && `# TASK\n${output.task}`,
    output.constraints && `# CONSTRAINTS\n${output.constraints}`,
    output.outputFormat && `# OUTPUT FORMAT\n${output.outputFormat}`,
  ].filter(Boolean).join('\n\n');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-3 pt-4 border-t border-[#e5e1de] dark:border-[#35302c]"
    >
      <div className="text-primary font-bold text-sm uppercase tracking-wider flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
        Before vs After
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-[#35302c] bg-[#1a1818] p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#6b625a] mb-2">
            Original Prompt
          </div>
          <p className="text-[12px] text-[#8a8280] leading-relaxed font-mono whitespace-pre-wrap line-clamp-5">
            {rawPrompt}
          </p>
        </div>
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2">
            Optimized Prompt
          </div>
          <p className="text-[12px] text-[#c8c0ba] leading-relaxed font-mono whitespace-pre-wrap line-clamp-5">
            {optimizedText}
          </p>
        </div>
      </div>
      <div className="rounded-lg border border-[#35302c] bg-[#1a1818] p-3">
        <div className="text-[10px] font-bold uppercase tracking-widest text-[#6b625a] mb-2">
          Compiler Changes
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CHANGES.map((change, i) => (
            <motion.span
              key={change}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/25 text-green-400 text-[11px] font-semibold"
            >
              <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              {change}
            </motion.span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
