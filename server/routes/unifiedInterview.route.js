import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import {
    getDashboardSummary,
    listUnifiedHistory,
    startUnifiedInterview,
    getUnifiedSession,
    beginVerbalInterview,
    submitVerbalAnswer,
    advanceVerbalQuestion,
    completeVerbalInterview,
    saveUnifiedDsaDraft,
    runUnifiedDsaCode,
    submitUnifiedDsaCode,
    completeUnifiedDsaStage,
    saveUnifiedQuizDraft,
    submitUnifiedQuizAndGenerateReport,
    retryReportGeneration,
    abandonUnifiedSession,
} from "../controllers/unifiedInterview.controller.js";

const unifiedInterviewRouter = express.Router();

// Wrap multer upload to return clean 400 JSON errors for invalid file type or size > 5MB
const handleResumeUpload = (req, res, next) => {
    upload.single("resume")(req, res, (err) => {
        if (err) {
            const status = err.statusCode || 400;
            const message =
                err.code === "LIMIT_FILE_SIZE"
                    ? "Resume file is too large. Maximum allowed size is 5 MB."
                    : err.message || "Invalid resume file upload.";
            return res.status(status).json({ message });
        }
        next();
    });
};

// Dashboard & History
unifiedInterviewRouter.get("/dashboard", isAuth, getDashboardSummary);
unifiedInterviewRouter.get("/history", isAuth, listUnifiedHistory);

// Session Lifecycle & Stage 1 (Start + Atomic 50-Credit Deduction + Resume Analysis)
unifiedInterviewRouter.post("/start", isAuth, handleResumeUpload, startUnifiedInterview);
unifiedInterviewRouter.get("/:id", isAuth, getUnifiedSession);
unifiedInterviewRouter.post("/:id/begin-verbal", isAuth, beginVerbalInterview);
unifiedInterviewRouter.post("/:id/abandon", isAuth, abandonUnifiedSession);

// Stage 2: Verbal Interview
unifiedInterviewRouter.post("/:id/verbal/submit-answer", isAuth, submitVerbalAnswer);
unifiedInterviewRouter.post("/:id/verbal/advance", isAuth, advanceVerbalQuestion);
unifiedInterviewRouter.post("/:id/verbal/complete", isAuth, completeVerbalInterview);

// Stage 3: DSA Coding Challenge
unifiedInterviewRouter.post("/:id/dsa/save-draft", isAuth, saveUnifiedDsaDraft);
unifiedInterviewRouter.post("/:id/dsa/run", isAuth, runUnifiedDsaCode);
unifiedInterviewRouter.post("/:id/dsa/submit", isAuth, submitUnifiedDsaCode);
unifiedInterviewRouter.post("/:id/dsa/complete", isAuth, completeUnifiedDsaStage);

// Stage 4: Technical Quiz & Consolidated Report
unifiedInterviewRouter.post("/:id/quiz/save-draft", isAuth, saveUnifiedQuizDraft);
unifiedInterviewRouter.post("/:id/quiz/submit", isAuth, submitUnifiedQuizAndGenerateReport);
unifiedInterviewRouter.post("/:id/report/retry", isAuth, retryReportGeneration);

export default unifiedInterviewRouter;
