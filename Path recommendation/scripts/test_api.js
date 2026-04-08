import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

if (!API_KEY) {
    console.error("❌ ERROR: No GEMINI_API_KEY found in environment variables.");
    process.exit(1);
}

console.log(`Checking API Key: ${API_KEY.substring(0, 8)}... (Length: ${API_KEY.length})`);

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

async function run() {
    try {
        console.log("Attempting to generate content with 'gemini-1.5-flash'...");
        const result = await model.generateContent("Say hello");
        const response = await result.response;
        console.log("✅ SUCCESS! API is working.");
        console.log("Response:", response.text());
    } catch (error) {
        console.error("❌ FAILED.");
        console.error("Error Message:", error.message);

        if (error.message.includes("404")) {
            console.error("\n[DIAGNOSIS]: 404 means the model was not found.");
            console.error("1. Check if 'Generative Language API' is enabled in Google Cloud.");
            console.error("2. Your API key might be for a different project.");
            console.error("3. If you are in Europe, you might need to try a different location or model.");
        }
    }
}

run();
