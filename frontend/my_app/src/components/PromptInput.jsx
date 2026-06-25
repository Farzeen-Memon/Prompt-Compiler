
import React from 'react';

/**
 * PromptInput
 * Textarea for raw user input and trigger button for analysis.
 */
const PromptInput = ({ value, onChange, onAnalyze, isAnalyzing }) => {
    return (
        <div className="card">
            <div className="card-title">Raw Logic</div>
            <div className="input-group">
                <textarea
                    placeholder="Enter your prompt in any language..."
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    aria-label="Raw prompt input"
                />
            </div>
            <div className="flex justify-between items-center">
                <p style={{ margin: 0, fontSize: '0.8rem' }}>
                    {value.length} characters
                </p>
                <button
                    className="btn"
                    onClick={onAnalyze}
                    disabled={!value.trim() || isAnalyzing}
                >
                    {isAnalyzing ? "Analyzing..." : "Analyze Prompt"}
                </button>
            </div>
        </div>
    );
};

export default PromptInput;
