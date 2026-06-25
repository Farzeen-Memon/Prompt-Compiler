const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function checkModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // We can't easily list models with the SDK alone without hitting an endpoint.
        // Let's try gemini-1.5-flash-latest
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
        const result = await model.generateContent("hi");
        console.log("Success with gemini-1.5-flash-latest!");
    } catch (e) {
        console.log("Error for gemini-1.5-flash-latest:", e.message);
    }

    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("hi");
        console.log("Success with gemini-1.5-flash!");
    } catch (e) {
        console.log("Error for gemini-1.5-flash:", e.message);
    }
}

checkModels();
