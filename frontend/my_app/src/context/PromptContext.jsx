
import React, { createContext, useContext, useState } from 'react';

const PromptContext = createContext();

export const usePrompt = () => useContext(PromptContext);

export const PromptProvider = ({ children }) => {
    const [rawPrompt, setRawPrompt] = useState("");
    const [structuredData, setStructuredData] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [selectedLLM, setSelectedLLM] = useState("GPT-4");

    const value = {
        rawPrompt,
        setRawPrompt,
        structuredData,
        setStructuredData,
        isAnalyzing,
        setIsAnalyzing,
        selectedLLM,
        setSelectedLLM
    };

    return (
        <PromptContext.Provider value={value}>
            {children}
        </PromptContext.Provider>
    );
};
