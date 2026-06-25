import React from 'react';
import { motion } from 'framer-motion';

const STEPS = ['Prompt', 'Compile', 'Optimize', 'Evaluate', 'Execute', 'Compare'];

export default function PipelineStepper({ currentStep, isLoading, isDone }) {
  return (
    <div className="flex items-start w-full py-3">
      {STEPS.map((step, i) => {
        const done = isDone || i < currentStep;
        const active = !isDone && i === currentStep && isLoading;
        return (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <motion.div
                animate={active ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                transition={active ? { repeat: Infinity, duration: 0.9, ease: 'easeInOut' } : {}}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-colors duration-400
                  ${done
                    ? 'bg-green-500/15 border-green-500 text-green-400'
                    : active
                    ? 'bg-primary/15 border-primary text-primary'
                    : 'bg-[#24211e] border-[#35302c] text-[#5a534e]'
                  }`}
              >
                {done ? (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  i + 1
                )}
              </motion.div>
              <span
                className={`text-[9px] uppercase tracking-widest font-bold transition-colors duration-400
                  ${done ? 'text-green-400' : active ? 'text-primary' : 'text-[#5a534e]'}`}
              >
                {step}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="flex-1 mt-3 mx-1.5">
                <div className="h-px w-full bg-[#35302c] relative overflow-hidden">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-green-500"
                    initial={{ width: '0%' }}
                    animate={{ width: done ? '100%' : '0%' }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                  />
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
