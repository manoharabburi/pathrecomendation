import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";

async function listModels() {
    if (!API_KEY) {
        console.error("No API Key found in .env");
        return;
    }

    console.log(`API Key loaded: ${API_KEY.substring(0, 5)}...`);

    try {
        const genAI = new GoogleGenerativeAI(API_KEY);

        // Comprehensive list of potential model names
        const candidates = [
            "gemini-1.5-flash",
            "gemini-1.5-flash-001",
            "gemini-1.5-flash-002",
            "gemini-1.5-pro",
            "gemini-1.5-pro-001",
            "gemini-1.5-pro-002",
            "gemini-pro",
            "gemini-1.0-pro",
            "gemini-1.0-pro-001"
        ];

        console.log("Testing model availability...");

        let workingModel = null;

        for (const modelName of candidates) {
            try {
                console.log(`Testing ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hello, are you there?");
                const response = await result.response;
                const text = response.text();
                console.log(`SUCCESS: Model '${modelName}' works! Response: ${text.substring(0, 20)}...`);
                workingModel = modelName;
                break; // Stop at first success
            } catch (error) {
                const msg = error.message || "Unknown error";
                console.log(`FAILED: ${modelName} - ${msg.substring(0, 100)}`);
            }
        }

        if (workingModel) {
            console.log(`\nRECOMMENDATION: Update server.js to use: "${workingModel}"`);
        } else {
            console.log("\nNo working models found. Please check your API key, Region, or Quota.");
        }

    } catch (error) {
        console.error("Script fatal error:", error);
    }
}

listModels();
