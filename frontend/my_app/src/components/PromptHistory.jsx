import { motion, AnimatePresence } from 'framer-motion';

function groupByDate(history) {
  const now = Date.now();
  const today = [], yesterday = [], lastWeek = [], older = [];
  history.forEach((item) => {
    const diff = now - item.timestamp;
    if (diff < 86400000) today.push(item);
    else if (diff < 172800000) yesterday.push(item);
    else if (diff < 604800000) lastWeek.push(item);
    else older.push(item);
  });
  const groups = [];
  if (today.length) groups.push({ label: 'Today', items: today });
  if (yesterday.length) groups.push({ label: 'Yesterday', items: yesterday });
  if (lastWeek.length) groups.push({ label: 'Last Week', items: lastWeek });
  if (older.length) groups.push({ label: 'Older', items: older });
  return groups;
}

const MODEL_COLORS = {
  'GPT-4 Turbo': 'text-green-400',
  'Claude 3.5 Sonnet': 'text-orange-400',
  'Gemini 1.5 Pro': 'text-blue-400',
  'Llama 3 (70B)': 'text-purple-400',
};

export default function PromptHistory({ history, isOpen, onToggle, onRestore, onReplay, onCompare }) {
  const groups = groupByDate(history);

  return (
    <>
      {/* Toggle button */}
      <motion.button
        onClick={onToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title={isOpen ? 'Close History' : 'Open History'}
        className="fixed left-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center justify-center gap-1
          w-7 h-20 rounded-r-lg border border-l-0 border-[#35302c] bg-[#1c1c1c] text-[#6b625a]
          hover:text-primary hover:border-primary/40 transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-[8px] uppercase tracking-widest font-bold"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          History
        </span>
      </motion.button>

      {/* Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onToggle}
              className="fixed inset-0 z-40 bg-black/40"
            />
            {/* Panel */}
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-[#161616] border-r border-[#35302c] flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#35302c]">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Recent Prompts
                </div>
                <button onClick={onToggle} className="text-[#6b625a] hover:text-white transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto py-2">
                {groups.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-[#5a534e] text-sm text-center px-6">
                    <svg className="w-8 h-8 mb-2 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    No history yet. Generate a prompt to get started.
                  </div>
                ) : (
                  groups.map((group) => (
                    <div key={group.label} className="mb-2">
                      <div className="px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest text-[#5a534e]">
                        {group.label}
                      </div>
                      {group.items.map((item) => (
                        <motion.div
                          key={item.id}
                          whileHover={{ backgroundColor: '#1e1e1e' }}
                          className="px-4 py-2.5 cursor-pointer border-b border-[#1e1e1e]"
                        >
                          <div
                            onClick={() => onRestore(item)}
                            className="flex flex-col gap-1 mb-1.5"
                          >
                            <p className="text-[12px] text-[#c8c0ba] font-medium line-clamp-2 leading-snug">
                              {item.title}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-[#5a534e]">
                              <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              <span className={MODEL_COLORS[item.model] || 'text-[#8a8280]'}>{item.model}</span>
                              {item.quality && (
                                <span className="text-primary font-mono">★ {item.quality}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => onReplay(item)}
                              className="flex-1 py-1 text-[10px] font-semibold rounded border border-[#35302c] text-[#8a8280] hover:border-primary/50 hover:text-primary transition-colors"
                            >
                              Replay
                            </button>
                            <button
                              onClick={() => onCompare(item)}
                              className="flex-1 py-1 text-[10px] font-semibold rounded border border-[#35302c] text-[#8a8280] hover:border-blue-500/50 hover:text-blue-400 transition-colors"
                            >
                              Compare
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
