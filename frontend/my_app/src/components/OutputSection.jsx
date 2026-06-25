
import React from 'react';

/**
 * OutputSection
 * Placeholder for where the LLM's final response will appear.
 */
const OutputSection = () => {
    return (
        <div className="card" style={{ opacity: 0.7 }}>
            <div className="card-title">LLM Output</div>
            <div
                style={{
                    minHeight: '100px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px dashed var(--border-color)',
                    borderRadius: 'var(--radius)',
                    color: 'var(--text-secondary)'
                }}
            >
                Waiting for execution... (Feature pending)
            </div>
        </div>
    );
};

export default OutputSection;
