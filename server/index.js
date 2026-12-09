import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import "dotenv/config";
import connectDb from "./config/connectDb.js";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.routes.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import interviewRouter from "./routes/interview.route.js";
import dsaRouter from "./routes/dsa.route.js";
import quizRouter from "./routes/quiz.route.js";
import assessmentRouter from "./routes/assessment.route.js";
import unifiedInterviewRouter from "./routes/unifiedInterview.route.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, "../client/dist");

const app = express();
app.set("trust proxy", 1);

const configuredClientOrigin = process.env.CLIENT_URL ? process.env.CLIENT_URL.trim() : "";
app.use(cors({
    origin(origin, callback) {
        if (!origin) return callback(null, true);
        try {
            const parsed = new URL(origin);
            const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
            const isPreviewHost = parsed.hostname.endsWith(".run.app");
            const matchesConfigured = Boolean(configuredClientOrigin) && origin === configuredClientOrigin;
            if (isLocal || isPreviewHost || matchesConfigured) {
                return callback(null, true);
            }
        } catch {
            return callback(null, false);
        }
        return callback(null, false);
    },
    credentials: true
}));

app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/interview", interviewRouter);
app.use("/api/dsa", dsaRouter);
app.use("/api/quiz", quizRouter);
app.use("/api/assessment", assessmentRouter);
app.use("/api/unified-interview", unifiedInterviewRouter);

// Serve built frontend static assets
if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.use((req, res, next) => {
        if (req.method === "GET" && !req.path.startsWith("/api")) {
            return res.sendFile(path.join(clientDistPath, "index.html"));
        }
        next();
    });
}

// Graceful fallback for offline MongoDB errors
app.use((err, req, res, next) => {
    if (
        err.name === "MongooseError" ||
        err.name === "MongoNetworkError" ||
        err.message?.includes("buffering timed out")
    ) {
        console.warn("[AI Studio] Database offline — returning mock empty response");
        if (req.method === "GET") {
            return res.json(req.path.endsWith("s") || req.path.endsWith("s/") ? [] : {});
        }
        return res.status(503).json({ error: "Service temporarily unavailable (database offline)" });
    }
    next(err);
});

const PORT = Number(process.env.PORT) || 3000;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            console.warn("[AI Studio] JWT_SECRET not configured — using temporary dev fallback secret");
        }

        await connectDb();
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server is running on http://0.0.0.0:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exitCode = 1;
    }
};

startServer();