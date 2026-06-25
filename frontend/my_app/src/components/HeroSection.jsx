import { motion } from 'framer-motion';

const BADGES = [
  '✓ Multi-Agent Prompt Compiler',
  '✓ Token Optimization',
  '✓ Prompt Quality Analysis',
  '✓ Gemini Powered',
];

export default function HeroSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="px-6 lg:px-10 pt-7 pb-5 border-b border-[#e5e1de] dark:border-[#35302c]"
    >
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="text-[42px] font-black tracking-tight text-[#161412] dark:text-white mb-1"
      >
        Prompta
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.18, duration: 0.4 }}
        className="text-[#6b625a] dark:text-[#b3aaa2] text-base mb-4"
      >
        Transform vague ideas into production-ready prompts for any AI model.
      </motion.p>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="flex flex-wrap gap-2"
      >
        {BADGES.map((badge, i) => (
          <motion.span
            key={badge}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.28 + i * 0.06 }}
            className="px-3 py-1 text-xs font-semibold bg-primary/10 border border-primary/25 text-primary rounded-full"
          >
            {badge}
          </motion.span>
        ))}
      </motion.div>
    </motion.div>
  );
}
