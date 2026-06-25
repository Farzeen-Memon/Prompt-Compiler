/**
 * mockPromptService.js -> Real Agentic Service
 * Sends the user's objective to the backend agent pipeline.
 */

const API_URL = 'http://localhost:3001/api/optimize';

/**
 * Calls the Agentic Backend to analyze and optimize the prompt.
 * @param {string} rawPrompt  The user's raw objective text.
 * @param {string} model      Selected LLM model label.
 * @param {string} tone       Tone key.
 * @param {string} mode       Complexity mode (beginner | developer | research).
 */
export const analyzePrompt = async (rawPrompt, model, tone, mode = 'developer') => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rawPrompt, model, tone, mode }),
    });

    // 503 means the LLM failed and server fell back to rule-based engine.
    // We still return the data so the UI can display it with a warning banner.
    if (response.status === 503) {
      const data = await response.json();
      return { ...data, _isFallback: true };
    }

    if (!response.ok) {
      throw new Error(`Backend Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to fetch from agentic backend:", error);
    return {
      role: "Connection Error",
      task: "Could not connect to the backend. Make sure the server is running on port 3001.",
      constraints: "Check the terminal where you ran 'node server.js'.",
      outputFormat: "N/A",
      _isFallback: true,
      quality: { clarity: 0, context: 0, outputSpecification: 0, suggestions: ["Start the backend server with: node server.js"] }
    };
  }
};

/**
 * Formats a structured prompt output object as plain copyable text.
 */
export const formatPromptAsText = (output) => {
  const parts = [];
  if (output.role) parts.push(`# ROLE\n${output.role}`);
  if (output.context) parts.push(`# CONTEXT\n${output.context}`);
  if (output.modelHint) parts.push(`# MODEL HINT\n${output.modelHint}`);
  parts.push(`# TASK\n${output.task}`);
  parts.push(`# CONSTRAINTS\n${output.constraints}`);
  parts.push(`# OUTPUT FORMAT\n${output.outputFormat}`);

  return parts.join('\n\n');
};
