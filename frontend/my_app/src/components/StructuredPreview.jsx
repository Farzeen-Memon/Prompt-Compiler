
import React from 'react';

/**
 * StructuredPreview
 * Displays the decomposed prompt fields (Role, Task, Context, etc.)
 */
const StructuredPreview = ({ data }) => {
    if (!data) return null;

    const fields = [
        { key: 'role', label: 'Role' },
        { key: 'task', label: 'Task' },
        { key: 'context', label: 'Context' },
        { key: 'constraints', label: 'Constraints' },
        { key: 'outputFormat', label: 'Output Format' },
    ];

    return (
        <div className="card">
            <div className="card-title">Structured Prompt</div>

            <div className="flex flex-col gap-4">
                {fields.map((field) => (
                    <div key={field.key} className="field-preview">
                        <div className="field-label">{field.label}</div>
                        <div className="field-value">
                            {data[field.key] || "N/A"}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StructuredPreview;
