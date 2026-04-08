import axios from "axios";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

async function check() {
    try {
        const res = await axios.get(url);
        const names = (res.data.models || []).map(m => m.name.replace("models/", ""));
        fs.writeFileSync("models.json", JSON.stringify(names, null, 2));
        console.log("SUCCESS: Models written to models.json");
    } catch (error) {
        console.error("ERROR", error.message);
        if (error.response) console.error(JSON.stringify(error.response.data));
    }
}

check();
