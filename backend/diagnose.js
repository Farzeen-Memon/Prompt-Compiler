const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
require('dotenv').config();

async function diagnose() {
    const key = process.env.GEMINI_API_KEY;
    let log = '';

    log += `Key found: ${key ? 'YES' : 'NO'}\n`;
    log += `Key length: ${key ? key.length : 0}\n`;
    log += `Key value: ${key ? key.substring(0, 15) + '...' : 'MISSING'}\n`;

    try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent('Say: API key works');
        log += `\nSUCCESS: ${result.response.text()}\n`;
    } catch (e) {
        log += `\nFAILED\n`;
        log += `Error name: ${e.name}\n`;
        log += `Error message: ${e.message}\n`;
        log += `Error status: ${e.status}\n`;
        log += `Error statusText: ${e.statusText}\n`;
        if (e.errorDetails) {
            log += `Error details: ${JSON.stringify(e.errorDetails, null, 2)}\n`;
        }
    }

    fs.writeFileSync('diagnose_output.txt', log);
    process.stdout.write(log);
}

diagnose();
