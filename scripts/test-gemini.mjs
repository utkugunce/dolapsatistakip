import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error("GEMINI_API_KEY is not set.");
    process.exit(1);
}

async function listModelsRaw() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.models) {
            console.log("Available Gemini Generation Models:");
            data.models
                .filter(m => m.supportedGenerationMethods.includes("generateContent") && m.name.includes("gemini"))
                .forEach(m => console.log(`- ${m.name}`));
        } else {
            console.error("No models found or error:", data);
        }
    } catch (e) {
        console.error("Fetch error:", e);
    }
}

listModelsRaw();
