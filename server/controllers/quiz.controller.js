import {
    getCuratedQuizForRole,
    ROLE_QUIZ_BANKS,
    SUPPORTED_ROLES,
} from "../data/quizQuestions.js";
import { askAi, isAiConfigured, safeParseAiJson } from "../services/openrouter.service.js";
import { evaluateTechnicalQuiz } from "../services/aiAssessment.service.js";
import { store } from "../services/dataStore.service.js";

function sanitizeQuizForClient(quiz) {
    const plain = typeof quiz.toObject === "function" ? quiz.toObject() : quiz;
    const isCompleted = plain.status === "completed";

    return {
        _id: plain._id,
        targetRole: plain.targetRole,
        status: plain.status,
        totalQuestions: plain.totalQuestions || 10,
        selectedAnswers: plain.selectedAnswers || Array(10).fill(-1),
        // Never expose correctOptionIndex or explanation before final submission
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
        createdAt: plain.createdAt,
    };
}

async function generateCustomRoleQuestions(targetRole) {
    if (!isAiConfigured()) return null;

    try {
        const messages = [
            {
                role: "system",
                content: `Generate exactly 10 technical multiple-choice questions for a "${targetRole}" interview assessment.
Cover 4-5 distinct core topics relevant to ${targetRole}.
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

        if (!Array.isArray(list) || list.length !== 10) return null;

        const valid = list.every(
            (q) =>
                typeof q?.statement === "string" &&
                q.statement.trim().length > 5 &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                q.options.every((opt) => typeof opt === "string" && opt.trim().length > 0) &&
                Number.isInteger(q.correctOptionIndex) &&
                q.correctOptionIndex >= 0 &&
                q.correctOptionIndex <= 3 &&
                typeof q.topic === "string"
        );

        if (!valid) return null;

        return list.map((q, idx) => ({
            questionIndex: idx,
            statement: q.statement.trim(),
            options: q.options.map((o) => o.trim()),
            correctOptionIndex: q.correctOptionIndex,
            difficulty: ["Easy", "Medium", "Hard"].includes(q.difficulty) ? q.difficulty : "Medium",
            topic: q.topic.trim(),
            explanation: typeof q.explanation === "string" ? q.explanation.trim() : "",
        }));
    } catch (err) {
        console.warn("[quiz] Custom AI generation fallback to curated bank:", err.message);
        return null;
    }
}

export const getSupportedRoles = (req, res) => {
    return res.status(200).json({ roles: SUPPORTED_ROLES });
};

export const startTechnicalQuiz = async (req, res) => {
    try {
        const user = await store.findUserById(req.userId);
        const requestedRole =
            typeof req.body?.targetRole === "string" ? req.body.targetRole.trim().slice(0, 80) : "";
        const targetRole = requestedRole || user?.targetRole || "MERN Stack Developer";

        // Persist target role to user profile if provided
        if (requestedRole) {
            await store.updateUserTargetRole(req.userId, targetRole);
        }

        let questions = null;
        const isExactCurated = Object.keys(ROLE_QUIZ_BANKS).some(
            (r) => r.toLowerCase() === targetRole.toLowerCase()
        );

        if (!isExactCurated && isAiConfigured()) {
            questions = await generateCustomRoleQuestions(targetRole);
        }

        if (!questions) {
            const curated = getCuratedQuizForRole(targetRole);
            questions = curated.slice(0, 10).map((q, idx) => ({
                questionIndex: idx,
                statement: q.statement,
                options: q.options,
                correctOptionIndex: q.correctOptionIndex,
                difficulty: q.difficulty,
                topic: q.topic,
                explanation: q.explanation,
            }));
        }

        const quiz = await store.createTechnicalQuiz({
            userId: req.userId,
            targetRole,
            questions,
            selectedAnswers: Array(10).fill(-1),
            status: "in_progress",
            totalQuestions: 10,
        });

        return res.status(201).json(sanitizeQuizForClient(quiz));
    } catch (error) {
        console.error("[quiz] Start technical quiz failed:", error);
        return res.status(500).json({ message: "Failed to start technical knowledge quiz." });
    }
};

export const listMyQuizzes = async (req, res) => {
    try {
        const quizzes = await store.listTechnicalQuizzesForUser(req.userId);
        const summaries = quizzes.map((q) => ({
            _id: q._id,
            targetRole: q.targetRole,
            status: q.status,
            score: q.score,
            totalQuestions: q.totalQuestions || 10,
            percentage: q.percentage,
            completedAt: q.completedAt,
            createdAt: q.createdAt,
        }));
        return res.status(200).json(summaries);
    } catch (error) {
        console.error("[quiz] List quizzes failed:", error);
        return res.status(500).json({ message: "Failed to fetch technical quizzes." });
    }
};

export const getQuizById = async (req, res) => {
    try {
        const quiz = await store.findTechnicalQuizForUser(req.params.id, req.userId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found." });
        }
        return res.status(200).json(sanitizeQuizForClient(quiz));
    } catch (error) {
        console.error("[quiz] Get quiz failed:", error);
        return res.status(500).json({ message: "Failed to load quiz." });
    }
};

export const saveQuizDraftAnswers = async (req, res) => {
    try {
        const { selectedAnswers } = req.body ?? {};
        if (
            !Array.isArray(selectedAnswers) ||
            selectedAnswers.length !== 10 ||
            !selectedAnswers.every((a) => Number.isInteger(a) && a >= -1 && a <= 3)
        ) {
            return res.status(400).json({ message: "selectedAnswers must be an array of 10 option indices (-1 to 3)." });
        }

        const quiz = await store.findTechnicalQuizForUser(req.params.id, req.userId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found." });
        }
        if (quiz.status === "completed") {
            return res.status(400).json({ message: "Quiz has already been submitted." });
        }

        quiz.selectedAnswers = selectedAnswers;
        await store.saveTechnicalQuiz(quiz);
        return res.status(200).json({ saved: true });
    } catch (error) {
        console.error("[quiz] Save draft failed:", error);
        return res.status(500).json({ message: "Failed to save quiz progress." });
    }
};

export const submitTechnicalQuiz = async (req, res) => {
    try {
        const { selectedAnswers } = req.body ?? {};
        if (
            !Array.isArray(selectedAnswers) ||
            selectedAnswers.length !== 10 ||
            !selectedAnswers.every((a) => Number.isInteger(a) && a >= -1 && a <= 3)
        ) {
            return res.status(400).json({ message: "selectedAnswers must be an array of 10 option indices (-1 to 3)." });
        }

        const quiz = await store.findTechnicalQuizForUser(req.params.id, req.userId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found." });
        }
        if (quiz.status === "completed") {
            return res.status(200).json(sanitizeQuizForClient(quiz));
        }

        // Deterministic backend scoring using stored correctOptionIndex
        let correctAnswers = 0;
        let incorrectAnswers = 0;
        let unansweredQuestions = 0;
        const topicMap = new Map();
        const missedQuestions = [];

        quiz.questions.forEach((q, idx) => {
            const chosen = selectedAnswers[idx];
            const topicEntry = topicMap.get(q.topic) || { topic: q.topic, correct: 0, total: 0 };
            topicEntry.total += 1;

            if (chosen === -1) {
                unansweredQuestions += 1;
                missedQuestions.push(q);
            } else if (chosen === q.correctOptionIndex) {
                correctAnswers += 1;
                topicEntry.correct += 1;
            } else {
                incorrectAnswers += 1;
                missedQuestions.push(q);
            }

            topicMap.set(q.topic, topicEntry);
        });

        const totalQuestions = quiz.questions.length;
        const score = correctAnswers;
        const percentage = Math.round((correctAnswers / totalQuestions) * 100);
        const topicBreakdown = [...topicMap.values()].map((t) => ({
            ...t,
            percentage: Math.round((t.correct / t.total) * 100),
        }));

        const aiEvaluation = await evaluateTechnicalQuiz({
            targetRole: quiz.targetRole,
            score,
            totalQuestions,
            percentage,
            topicBreakdown,
            missedQuestions,
        });

        quiz.selectedAnswers = selectedAnswers;
        quiz.correctAnswers = correctAnswers;
        quiz.incorrectAnswers = incorrectAnswers;
        quiz.unansweredQuestions = unansweredQuestions;
        quiz.score = score;
        quiz.percentage = percentage;
        quiz.topicBreakdown = topicBreakdown;
        quiz.aiEvaluation = aiEvaluation;
        quiz.status = "completed";
        quiz.completedAt = new Date();

        await store.saveTechnicalQuiz(quiz);

        await store.saveAiInsights({
            userId: req.userId,
            assessmentId: String(quiz._id),
            module: "quiz",
            feedback: aiEvaluation.summary,
            strengths: aiEvaluation.strengths,
            weaknesses: aiEvaluation.weaknesses,
            recommendations: aiEvaluation.recommendations,
        });

        return res.status(200).json(sanitizeQuizForClient(quiz));
    } catch (error) {
        console.error("[quiz] Submit technical quiz failed:", error);
        return res.status(500).json({ message: "Failed to evaluate technical quiz." });
    }
};
