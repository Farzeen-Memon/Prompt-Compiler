const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // arbitrary

        // This is a hacky way to get the client or just use the list models feature if available
        // The SDK usually doesn't have a direct 'listModels' on the genAI object in all versions
        // but it's available via the URL.

        console.log("Checking API key...");
        const result = await model.generateContent("test");
        console.log("Key works!");
    } catch (e) {
        console.error("Error Detail:", e.message);
    }
}

listModels();
