import { motion } from 'framer-motion';

function QualityBar({ label, score, outOf = 10 }) {
  const pct = Math.min(100, (score / outOf) * 100);
  const color = score >= 8 ? 'bg-green-500' : score >= 5 ? 'bg-yellow-400' : 'bg-red-500';
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-[14px]">
        <span className="font-semibold text-[#c8c0ba]">{label}</span>
        <span className="font-mono text-primary font-bold">{score}/{outOf}</span>
      </div>
      <div className="h-1.5 w-full bg-[#35302c] rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${color} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function deriveInsights(quality) {
  const strengths = [];
  const weaknesses = [];
  const c = quality.clarity || 0;
  const ctx = quality.context || 0;
  const os = quality.outputSpecification || 0;
  if (c >= 7) strengths.push('Well structured'); else weaknesses.push('Improve clarity');
  if (ctx >= 7) strengths.push('Strong context'); else weaknesses.push('Add more context');
  if (os >= 7) strengths.push('Good output specification'); else weaknesses.push('Specify output format better');
  if (c >= 9) strengths.push('Highly unambiguous');
  if (ctx < 5) weaknesses.push('Could include examples');
  weaknesses.push('Could specify response length');
  return { strengths: strengths.slice(0, 3), weaknesses: weaknesses.slice(0, 3) };
}

export default function QualityAnalysis({ quality }) {
  if (!quality) return null;
  const overall = Math.round(
    ((quality.clarity || 0) + (quality.context || 0) + (quality.outputSpecification || 0)) / 3 * 10
  );
  const { strengths, weaknesses } = deriveInsights(quality);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-4 pt-4 border-t border-[#e5e1de] dark:border-[#35302c]"
    >
      {/* Header with overall score */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Prompt Quality Analysis
        </div>
        <div className="flex items-baseline gap-1">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-black text-primary font-mono"
          >
            {overall}
          </motion.span>
          <span className="text-sm text-[#6b625a] font-mono">/ 100</span>
        </div>
      </div>

      {/* Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <QualityBar label="Clarity" score={quality.clarity || 0} />
        <QualityBar label="Context" score={quality.context || 0} />
        <QualityBar label="Output Spec" score={quality.outputSpecification || 0} />
      </div>

      {/* Strengths + Weaknesses */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-green-400 mb-2">Strengths</div>
          <ul className="flex flex-col gap-1.5">
            {strengths.map((s) => (
              <li key={s} className="flex items-start gap-1.5 text-[12px] text-[#c8c0ba]">
                <span className="text-green-400 mt-0.5">•</span>{s}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 mb-2">Weaknesses</div>
          <ul className="flex flex-col gap-1.5">
            {weaknesses.map((w) => (
              <li key={w} className="flex items-start gap-1.5 text-[12px] text-[#c8c0ba]">
                <span className="text-yellow-400 mt-0.5">•</span>{w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Suggestions */}
      {quality.suggestions?.length > 0 && (
        <div className="rounded-lg bg-[#1a1818] border border-[#35302c] p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#6b625a] mb-2">
            Optimization Suggestions
          </div>
          <ul className="flex flex-col gap-2">
            {quality.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] text-[#c8c0ba]">
                <span className="text-primary mt-0.5">•</span>
                <span>{String(s)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
