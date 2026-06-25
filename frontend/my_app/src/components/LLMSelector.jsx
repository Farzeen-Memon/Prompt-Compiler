
import React from 'react';

const LLM_OPTIONS = [
    {
        id: 'GPT-4o',
        label: 'GPT-4o',
        provider: 'OpenAI',
        badge: 'Latest',
        badgeColor: '#10b981',
        description: 'Best for complex reasoning & coding tasks.',
        icon: '🟢',
    },
    {
        id: 'GPT-4',
        label: 'GPT-4',
        provider: 'OpenAI',
        description: 'Reliable, thorough, and widely supported.',
        icon: '🟢',
    },
    {
        id: 'Claude 3.5 Sonnet',
        label: 'Claude 3.5 Sonnet',
        provider: 'Anthropic',
        badge: 'Top rated',
        badgeColor: '#f59e0b',
        description: 'Exceptional nuance and long-context understanding.',
        icon: '🟠',
    },
    {
        id: 'Gemini 1.5 Pro',
        label: 'Gemini 1.5 Pro',
        provider: 'Google',
        description: 'Multimodal support with a massive context window.',
        icon: '🔵',
    },
    {
        id: 'Llama 3',
        label: 'Llama 3',
        provider: 'Meta · Open Source',
        description: 'Open weights, ideal for local or self-hosted use.',
        icon: '🦙',
    },
    {
        id: 'Mistral',
        label: 'Mistral',
        provider: 'Mistral AI · Open Source',
        description: 'Fast, efficient, and great for instruction-following.',
        icon: '💨',
    },
];

/**
 * LLMSelector
 * Card-grid picker to select the target Large Language Model.
 */
const LLMSelector = ({ selected, onSelect }) => {
    return (
        <div className="card">
            <div className="card-title">
                🎯 Target LLM
                <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-secondary)' }}>
                    Choose the model you're writing this prompt for
                </span>
            </div>

            <div className="llm-grid">
                {LLM_OPTIONS.map((llm) => (
                    <button
                        key={llm.id}
                        className={`llm-card${selected === llm.id ? ' llm-card--active' : ''}`}
                        onClick={() => onSelect(llm.id)}
                        title={llm.description}
                    >
                        <div className="llm-card__icon">{llm.icon}</div>
                        <div className="llm-card__info">
                            <div className="llm-card__name">
                                {llm.label}
                                {llm.badge && (
                                    <span className="llm-badge" style={{ backgroundColor: llm.badgeColor }}>
                                        {llm.badge}
                                    </span>
                                )}
                            </div>
                            <div className="llm-card__provider">{llm.provider}</div>
                            <div className="llm-card__desc">{llm.description}</div>
                        </div>
                        {selected === llm.id && <div className="llm-card__check">✓</div>}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default LLMSelector;
