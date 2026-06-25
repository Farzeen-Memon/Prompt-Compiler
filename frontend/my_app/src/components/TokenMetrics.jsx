import { motion } from 'framer-motion';

function MetricCard({ label, value, sub, highlight }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex flex-col gap-1 p-3 rounded-lg border ${
        highlight
          ? 'border-primary/30 bg-primary/5'
          : 'border-[#35302c] bg-[#1a1818]'
      }`}
    >
      <div className="text-[10px] uppercase tracking-widest font-semibold text-[#6b625a]">{label}</div>
      <div className={`text-2xl font-black font-mono leading-none ${highlight ? 'text-primary' : 'text-white'}`}>
        {value}
      </div>
      {sub && <div className="text-[10px] text-[#5a534e]">{sub}</div>}
    </motion.div>
  );
}

export default function TokenMetrics({ rawPrompt, output }) {
  const originalTokens = Math.round((rawPrompt?.length || 0) / 3.8);
  const optimizedTokens = output?.tokenCount || 0;
  const saved = Math.max(0, originalTokens - optimizedTokens);
  const reduction = originalTokens > 0 ? Math.round((saved / originalTokens) * 100) : 0;

  return (
    <div className="flex flex-col gap-2 pt-4 border-t border-[#e5e1de] dark:border-[#35302c]">
      <div className="text-primary font-bold text-sm uppercase tracking-wider">Token Optimization</div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <MetricCard label="Original" value={originalTokens} sub="tokens" />
        <MetricCard label="Optimized" value={optimizedTokens} sub="tokens" />
        <MetricCard label="Saved" value={saved > 0 ? `+${saved}` : '0'} sub="tokens" highlight />
        <MetricCard label="Reduction" value={`${reduction}%`} sub="efficiency" highlight />
      </div>
    </div>
  );
}
