import fs from "fs";
import path from "path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import {
    getQuestionBySlug,
    sanitizeQuestionForClient,
    selectThreeDistinctQuestions,
} from "../data/dsaQuestions.js";
import {
    getCuratedQuizForRole,
    ROLE_QUIZ_BANKS,
    SUPPORTED_ROLES,
} from "../data/quizQuestions.js";
import {
    ALLOWED_LANGUAGES,
    executeQuestionTestCases,
} from "../services/codeExecution.service.js";
import {
    evaluateDsaAssessment,
    evaluateTechnicalQuiz,
} from "../services/aiAssessment.service.js";
import { askAi, isAiConfigured, safeParseAiJson } from "../services/openrouter.service.js";
import {
    deductInterviewCreditsAtomically,
    refundInterviewCreditsOnce,
    UNIFIED_INTERVIEW_COST,
} from "../services/credit.service.js";
import {
    analyzeResumeWithAi,
    evaluateVerbalAnswerWithAi,
    generateConsolidatedUnifiedReport,
    generateVerbalInterviewQuestions,
} from "../services/unifiedAi.service.js";
import { store } from "../services/dataStore.service.js";

const UPLOAD_BASE_DIR = path.resolve("public");
const inFlightStartRequests = new Map();

function safeUnlinkUploadedFile(filePath) {
    if (!filePath) return;
    try {
        const resolved = path.resolve(filePath);
        if (resolved.startsWith(UPLOAD_BASE_DIR + path.sep) && fs.existsSync(resolved)) {
            fs.unlinkSync(resolved);
        }
    } catch {
        // Ignore cleanup errors
    }
}

async function extractPdfText(filePath) {
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(UPLOAD_BASE_DIR + path.sep)) {
        throw new Error("Invalid resume file path.");
    }
    const fileBuffer = await fs.promises.readFile(resolved);
    const uint8Array = new Uint8Array(fileBuffer);
    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    let text = "";
    const maxPages = Math.min(pdf.numPages || 1, 12);
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const pageText = content.items.map((item) => item.str || "").join(" ");
        text += pageText + "\n";
    }

    return text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function hydrateDsaForClient(assessment) {
    if (!assessment) return null;
    const plain = typeof assessment.toObject === "function" ? assessment.toObject() : assessment;
    const hydratedQuestions = (plain.questions || []).map((qState) => {
        const bankQuestion = getQuestionBySlug(qState.questionSlug);
        const clientQuestion = sanitizeQuestionForClient(bankQuestion);
        return {
            ...clientQuestion,
            questionSlug: qState.questionSlug,
            savedCode: qState.savedCode,
            lastLanguage: qState.lastLanguage,
            attempted: Boolean(qState.attempted),
            submitted: Boolean(qState.submitted),
            bestTestCasesPassed: qState.bestTestCasesPassed || 0,
            totalTestCases: qState.totalTestCases || 4,
            lastExecutionStatus: qState.lastExecutionStatus || "Not Submitted",
            lastExecutionTime: qState.lastExecutionTime || 0,
            lastMemoryUsage: qState.lastMemoryUsage || 0,
            lastTestResults: qState.lastTestResults || [],
        };
    });

    return {
        _id: plain._id,
        programmingLanguage: plain.programmingLanguage,
        status: plain.status,
        totalScore: plain.totalScore || 0,
        totalTestCasesPassed: plain.totalTestCasesPassed || 0,
        totalTestCasesCount: plain.totalTestCasesCount || 12,
        aiEvaluation: plain.aiEvaluation || null,
        questions: hydratedQuestions,
    };
}

function sanitizeQuizForClient(quiz) {
    if (!quiz) return null;
    const plain = typeof quiz.toObject === "function" ? quiz.toObject() : quiz;
    const isCompleted = plain.status === "completed";

    return {
        _id: plain._id,
        targetRole: plain.targetRole,
        status: plain.status,
        totalQuestions: plain.totalQuestions || 10,
        selectedAnswers: plain.selectedAnswers || Array(10).fill(-1),
        // Never expose correctOptionIndex or explanation before submission
        questions: (plain.questions || []).map((q, idx) => ({
            questionIndex: q.questionIndex ?? idx,
            statement: q.statement,
            options: q.options,
            difficulty: q.difficulty,
            topic: q.topic,
            ...(isCompleted
                ? {
                      correctOptionIndex: q.correctOptionIndex,
                      explanation: q.explanation,
                  }
                : {}),
        })),
        ...(isCompleted
            ? {
                  correctAnswers: plain.correctAnswers,
                  incorrectAnswers: plain.incorrectAnswers,
                  unansweredQuestions: plain.unansweredQuestions,
                  score: plain.score,
                  percentage: plain.percentage,
                  topicBreakdown: plain.topicBreakdown,
                  aiEvaluation: plain.aiEvaluation,
                  completedAt: plain.completedAt,
              }
            : {}),
    };
}

async function hydrateFullSession(session, userId) {
    const plain = typeof session.toObject === "function" ? session.toObject() : session;
    const [dsaAssessment, quiz] = await Promise.all([
        plain.dsaAssessmentId
            ? store.findCodingAssessmentForUser(String(plain.dsaAssessmentId), userId)
            : null,
        plain.technicalQuizId
            ? store.findTechnicalQuizForUser(String(plain.technicalQuizId), userId)
            : null,
    ]);

    return {
        _id: plain._id,
        sessionNumber: plain.sessionNumber || 1,
        targetRole: plain.targetRole,
        experienceLevel: plain.experienceLevel,
        programmingLanguage: plain.programmingLanguage,
        resumeFile: plain.resumeFile,
        resumeAnalysis: plain.resumeAnalysis,
        currentStage: plain.currentStage,
        status: plain.status,
        verbalInterview: plain.verbalInterview,
        dsaAssessment: hydrateDsaForClient(dsaAssessment),
        dsaScore: plain.dsaScore || 0,
        dsaCompleted: Boolean(plain.dsaCompleted),
        technicalQuiz: sanitizeQuizForClient(quiz),
        quizScore: plain.quizScore || 0,
        quizCompleted: Boolean(plain.quizCompleted),
        overallScore: plain.overallScore || 0,
        finalReport: plain.status === "completed" || plain.finalReport?.generatedAt || plain.finalReport?.generationError
            ? plain.finalReport
            : null,
        creditsDeducted: plain.creditsDeducted ?? 0,
        refunded: Boolean(plain.refunded),
        failureReason: plain.failureReason || "",
        startedAt: plain.startedAt || plain.createdAt,
        completedAt: plain.completedAt || null,
        createdAt: plain.createdAt,
    };
}

async function buildQuizQuestionsForRole(targetRole) {
    const isExactCurated = Object.keys(ROLE_QUIZ_BANKS).some(
        (r) => r.toLowerCase() === targetRole.toLowerCase()
    );

    if (!isExactCurated && isAiConfigured()) {
        try {
            const messages = [
                {
                    role: "system",
                    content: `Generate exactly 10 technical multiple-choice questions for a "${targetRole}" interview assessment.
Return strictly valid JSON:
{
  "questions": [
    {
      "statement": "Clear technical question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOptionIndex": 0,
      "difficulty": "Easy" | "Medium" | "Hard",
      "topic": "Short topic name",
      "explanation": "1 concise sentence explaining why the answer is correct"
    }
  ]
}`,
                },
                {
                    role: "user",
                    content: `Create 10 technical interview MCQs tailored specifically for: ${targetRole}`,
                },
            ];
            const raw = await askAi(messages);
            const parsed = safeParseAiJson(raw);
            const list = parsed?.questions;
            if (
                Array.isArray(list) &&
                list.length === 10 &&
                list.every(
                    (q) =>
                        typeof q?.statement === "string" &&
                        Array.isArray(q.options) &&
                        q.options.length === 4 &&
                        Number.isInteger(q.correctOptionIndex) &&
                        q.correctOptionIndex >= 0 &&
                        q.correctOptionIndex <= 3 &&
                        typeof q.topic === "string"
                )
            ) {
                return list.map((q, idx) => ({
                    questionIndex: idx,
                    statement: q.statement.trim(),
                    options: q.options.map((o) => String(o).trim()),
                    correctOptionIndex: q.correctOptionIndex,
                    difficulty: ["Easy", "Medium", "Hard"].includes(q.difficulty) ? q.difficulty : "Medium",
                    topic: q.topic.trim(),
                    explanation: typeof q.explanation === "string" ? q.explanation.trim() : "",
                }));
            }
        } catch (err) {
            console.warn("[unified] Custom role quiz AI fallback:", err.message);
        }
    }

    const curated = getCuratedQuizForRole(targetRole);
    return curated.slice(0, 10).map((q, idx) => ({
        questionIndex: idx,
        statement: q.statement,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        difficulty: q.difficulty,
        topic: q.topic,
        explanation: q.explanation,
    }));
}

// ============================================================
// OVERVIEW DASHBOARD SUMMARY
// ============================================================
export const getDashboardSummary = async (req, res) => {
    try {
        const [user, allSessions, activeSession] = await Promise.all([
            store.findUserById(req.userId),
            store.getAllUnifiedSessionsSummaryForUser(req.userId),
            store.findActiveIncompleteSession(req.userId),
        ]);

        const completedSessions = allSessions.filter((s) => s.status === "completed");
        const totalInterviews = allSessions.filter((s) => s.status !== "failed").length;
        const completedInterviews = completedSessions.length;
        const averageScore =
            completedInterviews > 0
                ? Math.round(
                      completedSessions.reduce((sum, s) => sum + (Number(s.overallScore) || 0), 0) /
                          completedInterviews
                  )
                : 0;

        const latestCompleted = completedSessions[0] || null;

        return res.status(200).json({
            availableCredits: user?.credits ?? 0,
            interviewCost: UNIFIED_INTERVIEW_COST,
            targetRole: user?.targetRole || latestCompleted?.targetRole || "",
            totalInterviews,
            completedInterviews,
            averageScore,
            latestInterview: latestCompleted
                ? {
                      _id: latestCompleted._id,
                      sessionNumber: latestCompleted.sessionNumber || 1,
                      targetRole: latestCompleted.targetRole,
                      overallScore: latestCompleted.overallScore || 0,
                      verbalScore: latestCompleted.verbalInterview?.score || 0,
                      dsaScore: latestCompleted.dsaScore || 0,
                      quizScore: latestCompleted.quizScore || 0,
                      readinessLevel: latestCompleted.finalReport?.readinessLevel || "Developing",
                      creditsDeducted: latestCompleted.creditsDeducted ?? UNIFIED_INTERVIEW_COST,
                      completedAt: latestCompleted.completedAt || latestCompleted.createdAt,
                  }
                : null,
            activeSession: activeSession
                ? {
                      _id: activeSession._id,
                      sessionNumber: activeSession.sessionNumber || 1,
                      targetRole: activeSession.targetRole,
                      programmingLanguage: activeSession.programmingLanguage,
                      currentStage: activeSession.currentStage,
                      status: activeSession.status,
                      startedAt: activeSession.startedAt || activeSession.createdAt,
                  }
                : null,
            recentSessions: allSessions
                .filter((s) => s.status !== "failed")
                .slice(0, 4)
                .map((s) => ({
                    _id: s._id,
                    sessionNumber: s.sessionNumber || 1,
                    targetRole: s.targetRole,
                    resumeFilename: s.resumeFile?.originalName || "Resume.pdf",
                    overallScore: s.overallScore || 0,
                    verbalScore: s.verbalInterview?.score || 0,
                    dsaScore: s.dsaScore || 0,
                    quizScore: s.quizScore || 0,
                    status: s.status,
                    currentStage: s.currentStage,
                    creditsDeducted: s.creditsDeducted ?? 0,
                    readinessLevel: s.finalReport?.readinessLevel || "",
                    createdAt: s.createdAt,
                })),
            supportedRoles: SUPPORTED_ROLES,
        });
    } catch (error) {
        console.error("[unified] Dashboard summary error:", error);
        return res.status(500).json({ message: "Failed to load dashboard summary." });
    }
};

// ============================================================
// UNIFIED INTERVIEW HISTORY (PAGINATED)
// ============================================================
export const listUnifiedHistory = async (req, res) => {
    try {
        const page = Number(req.query?.page) || 1;
        const limit = Number(req.query?.limit) || 10;
        const status = typeof req.query?.status === "string" ? req.query.status : "all";
        const search = typeof req.query?.search === "string" ? req.query.search : "";

        const result = await store.listUnifiedSessionsForUser(req.userId, {
            page,
            limit,
            status,
            search,
        });

        const records = (result.items || []).map((s) => ({
            _id: s._id,
            sessionNumber: s.sessionNumber || 1,
            userId: s.userId,
            targetRole: s.targetRole,
            experienceLevel: s.experienceLevel,
            programmingLanguage: s.programmingLanguage,
            resumeFilename: s.resumeFile?.originalName || "Resume.pdf",
            overallScore: s.overallScore || 0,
            verbalScore: s.verbalInterview?.score || 0,
            dsaScore: s.dsaScore || 0,
            quizScore: s.quizScore || 0,
            readinessLevel: s.finalReport?.readinessLevel || "",
            currentStage: s.currentStage,
            status: s.status,
            creditsDeducted: s.creditsDeducted ?? 0,
            refunded: Boolean(s.refunded),
            startedAt: s.startedAt || s.createdAt,
            completedAt: s.completedAt || null,
            createdAt: s.createdAt,
        }));

        return res.status(200).json({
            items: records,
            pagination: {
                total: result.total,
                page: result.page,
                limit: result.limit,
                totalPages: result.totalPages,
            },
        });
    } catch (error) {
        console.error("[unified] History list error:", error);
        return res.status(500).json({ message: "Failed to load interview history." });
    }
};

// ============================================================
// STAGE 1 & 2: START UNIFIED INTERVIEW + ATOMIC 50-CREDIT DEDUCTION + RESUME ANALYSIS
// ============================================================
export const startUnifiedInterview = async (req, res) => {
    const uploadedPath = req.file?.path;
    const rawIdemKey =
        typeof req.body?.idempotencyKey === "string"
            ? req.body.idempotencyKey.trim().slice(0, 100)
            : "";
    const lockKey = rawIdemKey ? `${req.userId}:${rawIdemKey}` : "";

    try {
        const targetRole =
            typeof req.body?.targetRole === "string" ? req.body.targetRole.trim().slice(0, 80) : "";
        const experienceLevel =
            typeof req.body?.experienceLevel === "string" && req.body.experienceLevel.trim()
                ? req.body.experienceLevel.trim().slice(0, 60)
                : "Mid-Level (2–4 years)";
        const rawLang =
            typeof req.body?.programmingLanguage === "string"
                ? req.body.programmingLanguage.trim().toLowerCase()
                : "javascript";
        const programmingLanguage = ALLOWED_LANGUAGES.includes(rawLang) ? rawLang : "javascript";

        if (!targetRole) {
            safeUnlinkUploadedFile(uploadedPath);
            return res.status(400).json({ message: "Please select a target job role." });
        }

        if (!req.file) {
            return res.status(400).json({ message: "Please upload your resume in PDF format (max 5 MB)." });
        }

        // Idempotency guard: if this exact click already created a session, return it without charging twice!
        if (rawIdemKey) {
            const existing = await store.findUnifiedSessionByIdempotencyKey(req.userId, rawIdemKey);
            if (existing) {
                safeUnlinkUploadedFile(uploadedPath);
                const user = await store.findUserById(req.userId);
                const hydrated = await hydrateFullSession(existing, req.userId);
                return res.status(200).json({
                    session: hydrated,
                    creditsLeft: user?.credits ?? 0,
                    deduplicated: true,
                });
            }
            if (inFlightStartRequests.has(lockKey)) {
                safeUnlinkUploadedFile(uploadedPath);
                return res.status(409).json({
                    message: "Your interview is already initializing. Please wait a moment.",
                });
            }
            inFlightStartRequests.set(lockKey, Date.now());
        }

        // Pre-check credit balance before creating a session shell
        const currentUser = await store.findUserById(req.userId);
        if (!currentUser) {
            safeUnlinkUploadedFile(uploadedPath);
            return res.status(404).json({ message: "User account not found." });
        }
        if ((currentUser.credits ?? 0) < UNIFIED_INTERVIEW_COST) {
            safeUnlinkUploadedFile(uploadedPath);
            return res.status(402).json({
                code: "INSUFFICIENT_CREDITS",
                currentBalance: currentUser.credits ?? 0,
                requiredCredits: UNIFIED_INTERVIEW_COST,
                message: `You need at least ${UNIFIED_INTERVIEW_COST} credits to start a unified interview (current balance: ${currentUser.credits ?? 0}).`,
            });
        }

        // Step A: Create session shell in "initialized" state
        const sessionNumber = await store.getNextSessionNumberForUser(req.userId);
        let session = await store.createUnifiedSession({
            userId: req.userId,
            sessionNumber,
            idempotencyKey: rawIdemKey || undefined,
            targetRole,
            experienceLevel,
            programmingLanguage,
            resumeFile: {
                originalName: String(req.file.originalname || "resume.pdf").slice(0, 180),
                mimeType: req.file.mimetype || "application/pdf",
                sizeBytes: req.file.size || 0,
                uploadedAt: new Date(),
            },
            currentStage: "resume_analysis",
            status: "initialized",
            creditsDeducted: 0,
            refunded: false,
            startedAt: new Date(),
        });

        // Step B: Atomic 50-credit deduction linked to this session ID
        const deduction = await deductInterviewCreditsAtomically({
            userId: req.userId,
            sessionId: session._id,
            idempotencyKey: rawIdemKey || undefined,
        });

        if (!deduction.ok) {
            session.status = "failed";
            session.failureReason = deduction.message;
            await store.saveUnifiedSession(session);
            safeUnlinkUploadedFile(uploadedPath);
            return res.status(deduction.code === "INSUFFICIENT_CREDITS" ? 402 : 400).json({
                code: deduction.code,
                currentBalance: deduction.currentBalance ?? 0,
                requiredCredits: UNIFIED_INTERVIEW_COST,
                message: deduction.message,
            });
        }

        session.creditsDeducted = UNIFIED_INTERVIEW_COST;
        session.creditTransactionId = deduction.transaction._id;
        session.status = "analyzing_resume";
        await store.saveUnifiedSession(session);

        // Step C: Extract PDF text & analyze resume + initialize all 3 stages atomically;
        // if ANYTHING fails here, automatically refund 50 credits once!
        try {
            const resumeText = await extractPdfText(uploadedPath);
            if (!resumeText || resumeText.length < 30) {
                throw new Error(
                    "Could not extract readable text from the uploaded PDF. Please upload a text-based PDF resume."
                );
            }

            const resumeAnalysis = await analyzeResumeWithAi({
                resumeText,
                targetRole,
                experienceLevel,
            });

            // Save user's preferred target role
            await store.updateUserTargetRole(req.userId, targetRole);

            // Generate 5 personalized verbal interview questions
            const verbalQuestions = await generateVerbalInterviewQuestions({
                targetRole,
                experienceLevel,
                resumeAnalysis,
                resumeText,
            });

            // Initialize Stage 2: 3 distinct DSA coding problems (Easy, Easy-Medium, Medium)
            const selectedDsa = selectThreeDistinctQuestions();
            const dsaQuestionStates = selectedDsa.map((q) => ({
                questionSlug: q.slug,
                title: q.title,
                difficulty: q.difficulty,
                topic: q.topic,
                savedCode: { ...q.starterCode },
                lastLanguage: programmingLanguage,
                attempted: false,
                submitted: false,
                bestTestCasesPassed: 0,
                totalTestCases: q.testCases.length,
                lastExecutionStatus: "Not Submitted",
                lastExecutionTime: 0,
                lastMemoryUsage: 0,
                lastSubmittedCode: "",
                lastTestResults: [],
            }));

            const codingAssessment = await store.createCodingAssessment({
                userId: req.userId,
                unifiedSessionId: session._id,
                targetRole,
                programmingLanguage,
                questions: dsaQuestionStates,
                startedAt: new Date(),
                durationSeconds: 2700,
                status: "in_progress",
                totalScore: 0,
                maxScore: 100,
                totalTestCasesPassed: 0,
                totalTestCasesCount: 12,
            });

            // Initialize Stage 3: 10 role-based technical MCQs
            const quizQuestions = await buildQuizQuestionsForRole(targetRole);
            const technicalQuiz = await store.createTechnicalQuiz({
                userId: req.userId,
                unifiedSessionId: session._id,
                targetRole,
                questions: quizQuestions,
                selectedAnswers: Array(10).fill(-1),
                status: "in_progress",
                totalQuestions: 10,
            });

            // Update unified session ready for Stage 1 summary -> Stage 2 verbal interview
            session.resumeText = resumeText.slice(0, 15000);
            session.resumeAnalysis = resumeAnalysis;
            session.verbalInterview = {
                questions: verbalQuestions,
                currentQuestionIndex: 0,
                completed: false,
                score: 0,
                confidence: 0,
                communication: 0,
                correctness: 0,
                strengths: [],
                weaknesses: [],
                completedAt: null,
            };
            session.dsaAssessmentId = codingAssessment._id;
            session.technicalQuizId = technicalQuiz._id;
            session.currentStage = "resume_analysis";
            session.status = "verbal_interview";
            await store.saveUnifiedSession(session);

            const hydrated = await hydrateFullSession(session, req.userId);
            return res.status(201).json({
                session: hydrated,
                creditsLeft: deduction.balanceAfter,
            });
        } catch (initError) {
            console.error("[unified] Initialization failed — issuing automatic refund:", initError.message);
            const refundResult = await refundInterviewCreditsOnce({
                userId: req.userId,
                sessionId: session._id,
                reason: initError.message || "Resume analysis failed",
            });

            return res.status(422).json({
                message:
                    initError.message ||
                    "Resume analysis failed. Your 50 credits have been automatically refunded.",
                refunded: Boolean(refundResult.refunded),
                creditsLeft: refundResult.balanceAfter,
            });
        }
    } catch (error) {
        if (error?.code === 11000 && rawIdemKey) {
            const existing = await store.findUnifiedSessionByIdempotencyKey(req.userId, rawIdemKey);
            if (existing) {
                const user = await store.findUserById(req.userId);
                const hydrated = await hydrateFullSession(existing, req.userId);
                return res.status(200).json({
                    session: hydrated,
                    creditsLeft: user?.credits ?? 0,
                    deduplicated: true,
                });
            }
        }
        console.error("[unified] Start unified interview error:", error);
        return res.status(500).json({ message: "Failed to start unified interview session." });
    } finally {
        safeUnlinkUploadedFile(uploadedPath);
        if (lockKey) {
            inFlightStartRequests.delete(lockKey);
        }
    }
};

// ============================================================
// LOAD / RESTORE UNIFIED SESSION (REFRESH-SAFE, 0 CREDITS)
// ============================================================
export const getUnifiedSession = async (req, res) => {
    try {
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session) {
            return res.status(404).json({ message: "Interview session not found." });
        }
        const hydrated = await hydrateFullSession(session, req.userId);
        return res.status(200).json({ session: hydrated });
    } catch (error) {
        console.error("[unified] Get session error:", error);
        return res.status(500).json({ message: "Failed to load interview session." });
    }
};

// ============================================================
// TRANSITION: RESUME SUMMARY -> VERBAL INTERVIEW
// ============================================================
export const beginVerbalInterview = async (req, res) => {
    try {
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session) {
            return res.status(404).json({ message: "Interview session not found." });
        }
        if (session.status === "completed") {
            const hydrated = await hydrateFullSession(session, req.userId);
            return res.status(200).json({ session: hydrated });
        }

        if (session.currentStage === "resume_analysis") {
            session.currentStage = "verbal_interview";
            session.status = "verbal_interview";
            await store.saveUnifiedSession(session);
        }

        const hydrated = await hydrateFullSession(session, req.userId);
        return res.status(200).json({ session: hydrated });
    } catch (error) {
        console.error("[unified] Begin verbal error:", error);
        return res.status(500).json({ message: "Failed to begin verbal interview." });
    }
};

// ============================================================
// STAGE 3: VERBAL INTERVIEW — SUBMIT ANSWER & COMPLETE
// ============================================================
export const submitVerbalAnswer = async (req, res) => {
    try {
        const { questionIndex, answer, timeTaken } = req.body ?? {};
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session) {
            return res.status(404).json({ message: "Interview session not found." });
        }
        if (session.verbalInterview?.completed || session.status === "completed") {
            return res.status(400).json({ message: "Verbal interview stage is already completed." });
        }

        const questions = session.verbalInterview?.questions || [];
        if (
            typeof questionIndex !== "number" ||
            !Number.isInteger(questionIndex) ||
            questionIndex < 0 ||
            questionIndex >= questions.length
        ) {
            return res.status(400).json({ message: "Invalid verbal question index." });
        }

        const targetQuestion = questions[questionIndex];
        const evaluation = await evaluateVerbalAnswerWithAi({
            question: targetQuestion.question,
            answer: typeof answer === "string" ? answer : "",
            timeTaken: Number(timeTaken) || 0,
            timeLimit: targetQuestion.timeLimit || 90,
            targetRole: session.targetRole,
        });

        targetQuestion.answer = typeof answer === "string" ? answer.slice(0, 5000) : "";
        targetQuestion.timeTaken = Math.max(0, Number(timeTaken) || 0);
        targetQuestion.confidence = evaluation.confidence;
        targetQuestion.communication = evaluation.communication;
        targetQuestion.correctness = evaluation.correctness;
        targetQuestion.score = evaluation.score;
        targetQuestion.feedback = evaluation.feedback;
        targetQuestion.evaluated = true;
        targetQuestion.answeredAt = new Date();

        session.verbalInterview.currentQuestionIndex = Math.min(
            questions.length - 1,
            questionIndex
        );

        await store.saveUnifiedSession(session);

        return res.status(200).json({
            questionIndex,
            evaluation,
            question: targetQuestion,
        });
    } catch (error) {
        console.error("[unified] Submit verbal answer error:", error);
        return res.status(500).json({ message: "Failed to evaluate verbal answer." });
    }
};

export const advanceVerbalQuestion = async (req, res) => {
    try {
        const { nextIndex } = req.body ?? {};
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session) {
            return res.status(404).json({ message: "Interview session not found." });
        }
        const total = session.verbalInterview?.questions?.length || 0;
        if (Number.isInteger(nextIndex) && nextIndex >= 0 && nextIndex < total) {
            session.verbalInterview.currentQuestionIndex = nextIndex;
            await store.saveUnifiedSession(session);
        }
        return res.status(200).json({ currentQuestionIndex: session.verbalInterview.currentQuestionIndex });
    } catch (error) {
        console.error("[unified] Advance verbal question error:", error);
        return res.status(500).json({ message: "Failed to update verbal question index." });
    }
};

export const completeVerbalInterview = async (req, res) => {
    try {
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session) {
            return res.status(404).json({ message: "Interview session not found." });
        }

        const questions = session.verbalInterview?.questions || [];
        const totalQuestions = questions.length || 1;

        let totalScore = 0;
        let totalConfidence = 0;
        let totalCommunication = 0;
        let totalCorrectness = 0;

        questions.forEach((q) => {
            totalScore += Number(q.score) || 0;
            totalConfidence += Number(q.confidence) || 0;
            totalCommunication += Number(q.communication) || 0;
            totalCorrectness += Number(q.correctness) || 0;
        });

        const avgOutOf10 = totalScore / totalQuestions;
        const verbalScorePercent = Math.round(avgOutOf10 * 10);
        const avgConfidence = Number((totalConfidence / totalQuestions).toFixed(1));
        const avgCommunication = Number((totalCommunication / totalQuestions).toFixed(1));
        const avgCorrectness = Number((totalCorrectness / totalQuestions).toFixed(1));

        const strengths = [];
        const weaknesses = [];
        if (avgConfidence >= 7) strengths.push(`Confident, structured verbal delivery (${avgConfidence}/10).`);
        else weaknesses.push(`Build more decisive, structured verbal explanations (confidence ${avgConfidence}/10).`);

        if (avgCommunication >= 7) strengths.push(`Clear technical communication (${avgCommunication}/10).`);
        else weaknesses.push(`Improve clarity and conciseness when walking through technical decisions (${avgCommunication}/10).`);

        if (avgCorrectness >= 7) strengths.push(`Strong technical accuracy grounded in resume projects (${avgCorrectness}/10).`);
        else weaknesses.push(`Deepen technical precision and concrete implementation details (${avgCorrectness}/10).`);

        session.verbalInterview.score = verbalScorePercent;
        session.verbalInterview.confidence = avgConfidence;
        session.verbalInterview.communication = avgCommunication;
        session.verbalInterview.correctness = avgCorrectness;
        session.verbalInterview.strengths = strengths;
        session.verbalInterview.weaknesses = weaknesses;
        session.verbalInterview.completed = true;
        session.verbalInterview.completedAt = new Date();

        // Automatically transition directly to Stage 3: DSA Coding Challenge
        session.currentStage = "dsa_assessment";
        session.status = "dsa_assessment";

        await store.saveUnifiedSession(session);
        const hydrated = await hydrateFullSession(session, req.userId);
        return res.status(200).json({ session: hydrated });
    } catch (error) {
        console.error("[unified] Complete verbal error:", error);
        return res.status(500).json({ message: "Failed to complete verbal interview stage." });
    }
};

// ============================================================
// STAGE 4: DSA CODING CHALLENGE (REUSES ONLINECOMPILER.IO & CODINGASSESSMENT)
// ============================================================
export const saveUnifiedDsaDraft = async (req, res) => {
    try {
        const { questionIndex, language, sourceCode } = req.body ?? {};
        if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex > 2) {
            return res.status(400).json({ message: "Invalid question index." });
        }
        if (!ALLOWED_LANGUAGES.includes(language)) {
            return res.status(400).json({ message: "Unsupported programming language." });
        }
        if (typeof sourceCode !== "string" || Buffer.byteLength(sourceCode, "utf8") > 50000) {
            return res.status(400).json({ message: "Invalid source code payload." });
        }

        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session || !session.dsaAssessmentId) {
            return res.status(404).json({ message: "Unified DSA stage not found." });
        }

        const assessment = await store.findCodingAssessmentForUser(
            String(session.dsaAssessmentId),
            req.userId
        );
        if (!assessment) {
            return res.status(404).json({ message: "Linked coding assessment not found." });
        }
        if (assessment.status === "completed") {
            return res.status(400).json({ message: "DSA stage is already completed." });
        }

        const qState = assessment.questions[questionIndex];
        if (!qState) {
            return res.status(404).json({ message: "Question state not found." });
        }
        if (!qState.savedCode) qState.savedCode = {};
        qState.savedCode[language] = sourceCode;
        qState.lastLanguage = language;
        qState.attempted = true;
        assessment.programmingLanguage = language;
        assessment.markModified?.("questions");

        await store.saveCodingAssessment(assessment);
        return res.status(200).json({ saved: true, questionIndex, language });
    } catch (error) {
        console.error("[unified] DSA save draft error:", error);
        return res.status(500).json({ message: "Failed to save code draft." });
    }
};

export const runUnifiedDsaCode = async (req, res) => {
    try {
        const { questionIndex, language, sourceCode } = req.body ?? {};
        if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex > 2) {
            return res.status(400).json({ message: "Invalid question index." });
        }

        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session || !session.dsaAssessmentId) {
            return res.status(404).json({ message: "Unified DSA stage not found." });
        }

        const assessment = await store.findCodingAssessmentForUser(
            String(session.dsaAssessmentId),
            req.userId
        );
        if (!assessment) {
            return res.status(404).json({ message: "Linked coding assessment not found." });
        }

        const qState = assessment.questions[questionIndex];
        const bankQuestion = getQuestionBySlug(qState?.questionSlug);
        if (!qState || !bankQuestion) {
            return res.status(404).json({ message: "Question definition not found." });
        }

        const execution = await executeQuestionTestCases({
            question: bankQuestion,
            sourceCode,
            language,
            mode: "run",
        });

        if (!qState.savedCode) qState.savedCode = {};
        qState.savedCode[language] = sourceCode;
        qState.lastLanguage = language;
        qState.attempted = true;
        assessment.markModified?.("questions");
        await store.saveCodingAssessment(assessment);

        await store.createCodingSubmission({
            userId: req.userId,
            assessmentId: assessment._id,
            unifiedSessionId: session._id,
            questionSlug: bankQuestion.slug,
            sourceCode,
            language,
            mode: "run",
            testCasesPassed: execution.testCasesPassed,
            totalTestCases: execution.totalTestCases,
            executionStatus: execution.executionStatus,
            executionTime: execution.executionTime,
            memoryUsage: execution.memoryUsage,
        });

        return res.status(200).json(execution);
    } catch (error) {
        console.error("[unified] DSA run error:", error);
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || "Code execution failed." });
    }
};

export const submitUnifiedDsaCode = async (req, res) => {
    try {
        const { questionIndex, language, sourceCode } = req.body ?? {};
        if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex > 2) {
            return res.status(400).json({ message: "Invalid question index." });
        }

        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session || !session.dsaAssessmentId) {
            return res.status(404).json({ message: "Unified DSA stage not found." });
        }

        const assessment = await store.findCodingAssessmentForUser(
            String(session.dsaAssessmentId),
            req.userId
        );
        if (!assessment) {
            return res.status(404).json({ message: "Linked coding assessment not found." });
        }
        if (assessment.status === "completed") {
            return res.status(400).json({ message: "DSA stage has already been finalized." });
        }

        const qState = assessment.questions[questionIndex];
        const bankQuestion = getQuestionBySlug(qState?.questionSlug);
        if (!qState || !bankQuestion) {
            return res.status(404).json({ message: "Question definition not found." });
        }

        const execution = await executeQuestionTestCases({
            question: bankQuestion,
            sourceCode,
            language,
            mode: "submit",
        });

        if (!qState.savedCode) qState.savedCode = {};
        qState.savedCode[language] = sourceCode;
        qState.lastLanguage = language;
        qState.attempted = true;
        qState.submitted = true;
        qState.lastSubmittedCode = sourceCode;
        qState.lastExecutionStatus = execution.executionStatus;
        qState.lastExecutionTime = execution.executionTime;
        qState.lastMemoryUsage = execution.memoryUsage;
        qState.lastTestResults = execution.results.map((r) => ({
            testCaseNumber: r.testCaseNumber,
            passed: r.passed,
            status: r.status,
            executionTime: r.executionTime,
            memoryUsage: r.memoryUsage,
            isHidden: r.isHidden,
        }));

        if (execution.testCasesPassed >= (qState.bestTestCasesPassed || 0)) {
            qState.bestTestCasesPassed = execution.testCasesPassed;
        }

        const totalPassed = assessment.questions.reduce(
            (sum, q) => sum + (q.bestTestCasesPassed || 0),
            0
        );
        const totalPossible = assessment.questions.reduce(
            (sum, q) => sum + (q.totalTestCases || 4),
            0
        );
        assessment.totalTestCasesPassed = totalPassed;
        assessment.totalTestCasesCount = totalPossible;
        assessment.totalScore = totalPossible > 0 ? Math.round((totalPassed / totalPossible) * 100) : 0;
        assessment.markModified?.("questions");

        await store.saveCodingAssessment(assessment);

        await store.createCodingSubmission({
            userId: req.userId,
            assessmentId: assessment._id,
            unifiedSessionId: session._id,
            questionSlug: bankQuestion.slug,
            sourceCode,
            language,
            mode: "submit",
            testCasesPassed: execution.testCasesPassed,
            totalTestCases: execution.totalTestCases,
            executionStatus: execution.executionStatus,
            executionTime: execution.executionTime,
            memoryUsage: execution.memoryUsage,
        });

        session.dsaScore = assessment.totalScore;
        await store.saveUnifiedSession(session);

        return res.status(200).json({
            execution,
            assessmentScore: assessment.totalScore,
            totalTestCasesPassed: assessment.totalTestCasesPassed,
            totalTestCasesCount: assessment.totalTestCasesCount,
            questionState: {
                questionIndex,
                submitted: qState.submitted,
                bestTestCasesPassed: qState.bestTestCasesPassed,
                lastExecutionStatus: qState.lastExecutionStatus,
            },
        });
    } catch (error) {
        console.error("[unified] DSA submit error:", error);
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || "Code submission failed." });
    }
};

export const completeUnifiedDsaStage = async (req, res) => {
    try {
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session || !session.dsaAssessmentId) {
            return res.status(404).json({ message: "Unified DSA stage not found." });
        }

        const assessment = await store.findCodingAssessmentForUser(
            String(session.dsaAssessmentId),
            req.userId
        );
        if (!assessment) {
            return res.status(404).json({ message: "Linked coding assessment not found." });
        }

        // Explicitly record any unsubmitted questions as Incomplete (0 passed)
        assessment.questions.forEach((q) => {
            if (!q.submitted) {
                q.bestTestCasesPassed = 0;
                q.lastExecutionStatus = "Incomplete";
            }
        });

        const totalPassed = assessment.questions.reduce(
            (sum, q) => sum + (q.bestTestCasesPassed || 0),
            0
        );
        const totalPossible = assessment.questions.reduce(
            (sum, q) => sum + (q.totalTestCases || 4),
            0
        );

        assessment.totalTestCasesPassed = totalPassed;
        assessment.totalTestCasesCount = totalPossible;
        assessment.totalScore = totalPossible > 0 ? Math.round((totalPassed / totalPossible) * 100) : 0;
        assessment.status = "completed";
        assessment.completedAt = new Date();

        const aiEvaluation = await evaluateDsaAssessment(assessment);
        assessment.aiEvaluation = aiEvaluation;
        await store.saveCodingAssessment(assessment);

        session.dsaScore = assessment.totalScore;
        session.dsaCompleted = true;
        session.dsaCompletedAt = new Date();
        // Automatically transition directly to Stage 4: Technical Quiz
        session.currentStage = "technical_quiz";
        session.status = "technical_quiz";

        await store.saveUnifiedSession(session);
        const hydrated = await hydrateFullSession(session, req.userId);
        return res.status(200).json({ session: hydrated });
    } catch (error) {
        console.error("[unified] Complete DSA stage error:", error);
        return res.status(500).json({ message: "Failed to complete DSA coding stage." });
    }
};

// ============================================================
// STAGE 5: ROLE-BASED TECHNICAL QUIZ + CONSOLIDATED REPORT GENERATION
// ============================================================
export const saveUnifiedQuizDraft = async (req, res) => {
    try {
        const { selectedAnswers } = req.body ?? {};
        if (
            !Array.isArray(selectedAnswers) ||
            selectedAnswers.length !== 10 ||
            !selectedAnswers.every((a) => Number.isInteger(a) && a >= -1 && a <= 3)
        ) {
            return res.status(400).json({ message: "selectedAnswers must be an array of 10 indices (-1 to 3)." });
        }

        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session || !session.technicalQuizId) {
            return res.status(404).json({ message: "Unified quiz stage not found." });
        }

        const quiz = await store.findTechnicalQuizForUser(String(session.technicalQuizId), req.userId);
        if (!quiz) {
            return res.status(404).json({ message: "Linked technical quiz not found." });
        }
        if (quiz.status === "completed") {
            return res.status(400).json({ message: "Quiz has already been submitted." });
        }

        quiz.selectedAnswers = selectedAnswers;
        await store.saveTechnicalQuiz(quiz);
        return res.status(200).json({ saved: true });
    } catch (error) {
        console.error("[unified] Quiz draft save error:", error);
        return res.status(500).json({ message: "Failed to save quiz progress." });
    }
};

export const submitUnifiedQuizAndGenerateReport = async (req, res) => {
    try {
        const { selectedAnswers } = req.body ?? {};
        if (
            !Array.isArray(selectedAnswers) ||
            selectedAnswers.length !== 10 ||
            !selectedAnswers.every((a) => Number.isInteger(a) && a >= -1 && a <= 3)
        ) {
            return res.status(400).json({ message: "selectedAnswers must be an array of 10 indices (-1 to 3)." });
        }

        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session || !session.technicalQuizId) {
            return res.status(404).json({ message: "Unified quiz stage not found." });
        }

        // If already completed, return the persisted report immediately without regenerating
        if (session.status === "completed" && session.finalReport?.generatedAt) {
            const hydrated = await hydrateFullSession(session, req.userId);
            return res.status(200).json({ session: hydrated });
        }

        const [dsaAssessment, quiz] = await Promise.all([
            session.dsaAssessmentId
                ? store.findCodingAssessmentForUser(String(session.dsaAssessmentId), req.userId)
                : null,
            store.findTechnicalQuizForUser(String(session.technicalQuizId), req.userId),
        ]);

        if (!quiz) {
            return res.status(404).json({ message: "Linked technical quiz not found." });
        }

        // Deterministic backend grading of all 10 MCQs
        if (quiz.status !== "completed") {
            let correctAnswers = 0;
            let incorrectAnswers = 0;
            let unansweredQuestions = 0;
            const topicMap = new Map();
            const missedQuestions = [];

            quiz.questions.forEach((q, idx) => {
                const chosen = selectedAnswers[idx];
                const entry = topicMap.get(q.topic) || { topic: q.topic, correct: 0, total: 0 };
                entry.total += 1;

                if (chosen === -1) {
                    unansweredQuestions += 1;
                    missedQuestions.push(q);
                } else if (chosen === q.correctOptionIndex) {
                    correctAnswers += 1;
                    entry.correct += 1;
                } else {
                    incorrectAnswers += 1;
                    missedQuestions.push(q);
                }
                topicMap.set(q.topic, entry);
            });

            const totalQuestions = quiz.questions.length || 10;
            const percentage = Math.round((correctAnswers / totalQuestions) * 100);
            const topicBreakdown = [...topicMap.values()].map((t) => ({
                ...t,
                percentage: Math.round((t.correct / t.total) * 100),
            }));

            const quizAi = await evaluateTechnicalQuiz({
                targetRole: quiz.targetRole,
                score: correctAnswers,
                totalQuestions,
                percentage,
                topicBreakdown,
                missedQuestions,
            });

            quiz.selectedAnswers = selectedAnswers;
            quiz.correctAnswers = correctAnswers;
            quiz.incorrectAnswers = incorrectAnswers;
            quiz.unansweredQuestions = unansweredQuestions;
            quiz.score = correctAnswers;
            quiz.percentage = percentage;
            quiz.topicBreakdown = topicBreakdown;
            quiz.aiEvaluation = quizAi;
            quiz.status = "completed";
            quiz.completedAt = new Date();
            await store.saveTechnicalQuiz(quiz);
        }

        session.quizScore = quiz.percentage || 0;
        session.quizCompleted = true;
        session.quizCompletedAt = quiz.completedAt || new Date();
        session.currentStage = "final_report";
        session.status = "generating_report";
        await store.saveUnifiedSession(session);

        // Generate ONE consolidated final report (30% Verbal + 40% DSA + 30% Quiz)
        try {
            const finalReport = await generateConsolidatedUnifiedReport({
                session,
                dsaAssessment,
                quiz,
            });

            session.finalReport = finalReport;
            session.overallScore = finalReport.overallScore;
            session.status = "completed";
            session.completedAt = new Date();
            await store.saveUnifiedSession(session);

            await store.saveAiInsights({
                userId: req.userId,
                assessmentId: String(session._id),
                module: "centralized",
                feedback: finalReport.readinessReason,
                strengths: finalReport.aiInsights.strengths,
                weaknesses: finalReport.aiInsights.weaknesses,
                recommendations: finalReport.improvementRoadmap.map((r) => `${r.title}: ${r.action}`),
            });

            const hydrated = await hydrateFullSession(session, req.userId);
            return res.status(200).json({ session: hydrated });
        } catch (reportError) {
            console.error("[unified] Final report generation failed:", reportError);
            session.finalReport = {
                ...(session.finalReport || {}),
                generationError: "Final AI report synthesis encountered an error. Click Retry to generate your report without using extra credits.",
            };
            await store.saveUnifiedSession(session);
            const hydrated = await hydrateFullSession(session, req.userId);
            return res.status(502).json({
                message: "Quiz submitted, but final report generation failed. You can retry without using additional credits.",
                session: hydrated,
            });
        }
    } catch (error) {
        console.error("[unified] Submit quiz error:", error);
        return res.status(500).json({ message: "Failed to submit quiz and generate final report." });
    }
};

// ============================================================
// SAFE REPORT RETRY (0 CREDITS) & ABANDON SESSION
// ============================================================
export const retryReportGeneration = async (req, res) => {
    try {
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session) {
            return res.status(404).json({ message: "Interview session not found." });
        }
        if (session.status === "completed" && session.finalReport?.generatedAt) {
            const hydrated = await hydrateFullSession(session, req.userId);
            return res.status(200).json({ session: hydrated });
        }

        const [dsaAssessment, quiz] = await Promise.all([
            session.dsaAssessmentId
                ? store.findCodingAssessmentForUser(String(session.dsaAssessmentId), req.userId)
                : null,
            session.technicalQuizId
                ? store.findTechnicalQuizForUser(String(session.technicalQuizId), req.userId)
                : null,
        ]);

        const finalReport = await generateConsolidatedUnifiedReport({
            session,
            dsaAssessment,
            quiz,
        });

        session.finalReport = finalReport;
        session.overallScore = finalReport.overallScore;
        session.currentStage = "final_report";
        session.status = "completed";
        session.completedAt = new Date();
        await store.saveUnifiedSession(session);

        const hydrated = await hydrateFullSession(session, req.userId);
        return res.status(200).json({ session: hydrated });
    } catch (error) {
        console.error("[unified] Retry report error:", error);
        return res.status(500).json({ message: "Report generation retry failed. Please try again shortly." });
    }
};

export const abandonUnifiedSession = async (req, res) => {
    try {
        const session = await store.findUnifiedSessionForUser(req.params.id, req.userId);
        if (!session) {
            return res.status(404).json({ message: "Interview session not found." });
        }
        if (session.status === "completed" || session.status === "failed") {
            return res.status(400).json({ message: "Cannot abandon a finalized interview session." });
        }
        session.status = "abandoned";
        await store.saveUnifiedSession(session);
        return res.status(200).json({ abandoned: true, sessionId: session._id });
    } catch (error) {
        console.error("[unified] Abandon session error:", error);
        return res.status(500).json({ message: "Failed to abandon session." });
    }
};
