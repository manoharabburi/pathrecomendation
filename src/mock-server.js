import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
const PORT = 5000;
const SECRET_KEY = process.env.JWT_SECRET || "your_secret_key";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

// Middleware
app.use(cors());
app.use(express.json());

// --- In-Memory Data Store ---
const db = {
    users: [],
    learningPaths: [],
    progress: [],
    quizzes: [],
    interactions: [],
    threads: [],
    posts: []
};

// --- Helper Functions ---
const generateToken = (user) => {
    return jwt.sign({ id: user._id, email: user.email }, SECRET_KEY, { expiresIn: "1h" });
};

const findUserByEmail = (email) => db.users.find(u => u.email === email);
const findUserById = (id) => db.users.find(u => u._id === id);

// --- AI Configuration ---
let model = null;
if (GEMINI_API_KEY) {
    try {
        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        model = genAI.getGenerativeModel({ model: "gemini-pro" });
        console.log("Mock Server: Gemini AI configured.");
    } catch (err) {
        console.error("Mock Server: Failed to configure Gemini AI", err.message);
    }
}

// --- Middleware: Verify Token ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ error: "Access token required" });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: "Invalid or expired token" });
        req.user = user;
        
        // Recreate user in memory if they were lost due to server restart
        if (!findUserById(user.id)) {
            db.users.push({
                _id: user.id,
                email: user.email,
                password: "mocked_password",
                xpPoints: 1250,
                streakDays: 5,
                lastActiveDate: new Date(),
                skills: ["React", "JavaScript"],
                goals: ["Software Engineer"]
            });
        }
        
        next();
    });
};

// --- Routes ---

app.get("/", (req, res) => {
    res.send("Mock Server is running. The API is accessible under /api/*");
});

// 1. Auth
app.post("/api/register", (req, res) => {
    const { email, password } = req.body;
    if (findUserByEmail(email)) {
        return res.status(400).json({ error: "User already exists" });
    }

    const newUser = {
        _id: "user_" + Date.now(), // Mock ID
        email,
        password, // Storing plain text for mock purposes (IRL use bcrypt)
        xpPoints: 0,
        streakDays: 0,
        lastActiveDate: new Date(),
        skills: [],
        goals: []
    };

    db.users.push(newUser);
    console.log(`[MockDB] User registered: ${email}`);
    res.status(201).json({ message: "User registered successfully" });
});

app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    let user = findUserByEmail(email);

    if (!user) {
        // Auto-register on login for the mock server, 
        // because in-memory data clears on server restart.
        user = {
            _id: "user_" + Date.now(),
            email,
            password,
            xpPoints: 1250,
            streakDays: 5,
            lastActiveDate: new Date(),
            skills: ["React", "JavaScript"],
            goals: ["Software Engineer"]
        };
        db.users.push(user);
        console.log(`[MockDB] Auto-registered missing user on login: ${email}`);
    } else if (user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = generateToken(user);
    res.status(200).json({ token });
});

// 2. Profile
app.get("/api/profile", authenticateToken, (req, res) => {
    const user = findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ skills: user.skills, goals: user.goals });
});

app.post("/api/profile", authenticateToken, (req, res) => {
    const { skills, goals } = req.body;
    const user = findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (skills) user.skills = skills;
    if (goals) user.goals = goals;

    res.json({ skills: user.skills, goals: user.goals });
});

// 3. Learning Path
app.post("/api/learning-path/generate", authenticateToken, async (req, res) => {
    const user = findUserById(req.user.id);
    let { goal, level = "beginner" } = req.body;

    // Handle empty or whitespace-only goals
    if (!goal || !goal.trim()) {
        goal = user?.goals?.[0] || "Software Engineer";
    }

    try {
        let modules = [];

        // Attempt AI Generation
        if (model) {
            try {
                const prompt = `Create a sequenced learning path to become ${goal} for a ${level} learner.\nReturn JSON array of 6 objects with keys: title, description.`;
                const result = await model.generateContent(prompt);
                const response = await result.response;
                let text = response.text().replace(/```json|```/g, "").trim();
                modules = JSON.parse(text);
            } catch (e) {
                console.error("[MockDB] AI Gen failed, using fallback. Error:", e);
                // Fallthrough
            }
        }

        // Fallback if AI off or failed
        if (modules.length === 0) {
            modules = [
                { title: `${goal}: Foundations`, description: `Core ${goal} concepts and tools for a ${level} learner.` },
                { title: `Essential Tools`, description: "Setup environment, tools, and basic workflows." },
                { title: "Core Concepts I", description: "First fundamentals with small exercises." },
                { title: "Core Concepts II", description: "Applied mini-projects and review." },
                { title: "Project 1", description: "Build a practical app using learned concepts." },
                { title: "Project 2", description: "Extend the app with advanced features." },
            ];
        }

        // Assign IDs to modules
        modules = modules.map((m, idx) => ({
            ...m,
            _id: "mod_" + Date.now() + "_" + idx,
            completed: false
        }));

        // Save/Update path
        const existingPathIndex = db.learningPaths.findIndex(lp => lp.userId === req.user.id);
        const newPath = { userId: req.user.id, modules };

        if (existingPathIndex >= 0) {
            db.learningPaths[existingPathIndex] = newPath;
        } else {
            db.learningPaths.push(newPath);
        }

        res.json(newPath);

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Generation failed" });
    }
});

app.get("/api/learning-path", authenticateToken, (req, res) => {
    const path = db.learningPaths.find(lp => lp.userId === req.user.id);
    res.json(path || null);
});

app.patch("/api/learning-path/module/:moduleId", authenticateToken, (req, res) => {
    const { moduleId } = req.params;
    const { completed } = req.body;

    const path = db.learningPaths.find(lp => lp.userId === req.user.id);
    if (!path) return res.status(404).json({ error: "Path not found" });

    const module = path.modules.find(m => m._id === moduleId);
    if (!module) return res.status(404).json({ error: "Module not found" });

    module.completed = completed;
    res.json(path);
});

// 4. Progress & API Status
app.get("/api/status", authenticateToken, (req, res) => {
    res.json({
        apiProvider: "Mock Server (Gemini usually)",
        model: "mock-model",
        hasApiKey: !!GEMINI_API_KEY,
        hasServiceAccount: false,
        apiConnected: true
    });
});

app.get("/api/progress", authenticateToken, (req, res) => {
    let progress = db.progress.find(p => p.userId === req.user.id);
    const user = findUserById(req.user.id);

    // Seed dummy data if none exists
    if (!progress || progress.quizScores.length === 0) {
        progress = {
            userId: req.user.id,
            overallProgress: 68,
            quizScores: [
                { moduleId: "mod_1", score: 8, totalQuestions: 10, percentage: 80, completedAt: new Date(Date.now() - 86400000 * 3) },
                { moduleId: "mod_2", score: 9, totalQuestions: 10, percentage: 90, completedAt: new Date(Date.now() - 86400000 * 2) },
                { moduleId: "mod_3", score: 10, totalQuestions: 10, percentage: 100, completedAt: new Date(Date.now() - 86400000 * 1) },
                { moduleId: "mod_4", score: 7, totalQuestions: 10, percentage: 70, completedAt: new Date() }
            ]
        };
        db.progress = db.progress.filter(p => p.userId !== req.user.id);
        db.progress.push(progress);
    }
    
    // Ensure user has some XP and streak for the UI
    if (!user.xpPoints) user.xpPoints = 1250;
    if (!user.streakDays) user.streakDays = 5;

    res.json({
        overallProgress: progress.overallProgress,
        quizScores: progress.quizScores,
        xpPoints: user.xpPoints,
        streakDays: user.streakDays,
        lastActiveDate: user.lastActiveDate,
    });
});

app.post("/api/progress", authenticateToken, (req, res) => {
    const { overallProgress, quizScores } = req.body;

    let progress = db.progress.find(p => p.userId === req.user.id);
    if (!progress) {
        progress = { userId: req.user.id, overallProgress: 0, quizScores: [] };
        db.progress.push(progress);
    }

    if (overallProgress !== undefined) progress.overallProgress = overallProgress;
    if (quizScores) progress.quizScores = quizScores;

    res.json(progress);
});

// 5. Gamification
app.post("/api/xp", authenticateToken, (req, res) => {
    const { xpPoints } = req.body;
    const user = findUserById(req.user.id);
    if (user) user.xpPoints = (user.xpPoints || 0) + xpPoints;
    res.json({ xpPoints: user ? user.xpPoints : 0 });
});

app.post("/api/streak", authenticateToken, (req, res) => {
    // Naively increment streak for demo
    const user = findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Simple logic: if last active was not today, increment
    // For mock, just checking rough timestamp equality
    const now = new Date();
    user.lastActiveDate = now;
    // Just mock it to 1 if 0, or stick to current
    if (!user.streakDays) user.streakDays = 1;

    res.json({ streakDays: user.streakDays, lastActiveDate: user.lastActiveDate });
});

app.get("/api/leaderboard", (req, res) => {
    const sortedUsers = [...db.users]
        .sort((a, b) => b.xpPoints - a.xpPoints)
        .slice(0, 10)
        .map(u => ({ email: u.email, xpPoints: u.xpPoints }));
    res.json(sortedUsers);
});

// 6. Content/Quiz Gen
app.post("/api/generate-content", authenticateToken, async (req, res) => {
    const { topic, type } = req.body;
    // Mock response
    const dummyContent = `## ${topic} (${type})\n\nThis is a mock AI explanation for **${topic}**. \n- Key Concept 1\n- Key Concept 2\n\n*Generated by Mock Server*`;
    res.json({ content: dummyContent, topic, type });
});

app.get("/api/quiz/module/:moduleId", authenticateToken, (req, res) => {
    const { moduleId } = req.params;

    // Return static mock quiz
    res.json({
        moduleId,
        questions: [
            {
                question: "What is the primary function of this module?",
                options: ["To learn", "To sleep", "To eat", "To drive"],
                correctAnswer: "To learn"
            },
            {
                question: "True or False: This is a correct statement.",
                options: ["True", "False", "Maybe", "Unknown"],
                correctAnswer: "True"
            }
        ]
    });
});

app.post("/api/quiz/submit", authenticateToken, (req, res) => {
    const { moduleId, score, totalQuestions } = req.body;

    // Validate user and initialize progress
    let progress = db.progress.find(p => p.userId === req.user.id);
    if (!progress) {
        progress = { userId: req.user.id, overallProgress: 0, quizScores: [] };
        db.progress.push(progress);
    }

    const newScore = {
        moduleId,
        score,
        totalQuestions,
        percentage: Math.round((score / totalQuestions) * 100),
        completedAt: new Date()
    };

    progress.quizScores.push(newScore);

    // XP Award
    const user = findUserById(req.user.id);
    user.xpPoints += (score * 10);

    res.json({
        success: true,
        xpEarned: score * 10,
        newTotalXp: user.xpPoints,
        streakBonus: 0
    });
});

app.post("/api/chatbot", authenticateToken, async (req, res) => {
    if (model) {
        try {
            const { message } = req.body;
            const result = await model.generateContent(message);
            const response = await result.response;
            return res.json({
                response: response.text(),
                status: "success"
            });
        } catch (e) {
            console.error("Chatbot AI Error:", e);
        }
    }
    res.json({
        response: "I am a mock chatbot. The real AI service is disconnected.",
        status: "success"
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`\n---------------------------------------`);
    console.log(`🚀 MOCK SERVER running on http://localhost:${PORT}`);
    console.log(`   Simulating MongoDB with in-memory store`);
    console.log(`---------------------------------------\n`);
});
