import mongoose from "mongoose";
import crypto from "crypto";
import User from "../models/user.model.js";
import Interview from "../models/interview.model.js";
import CodingAssessment from "../models/codingAssessment.model.js";
import CodingSubmission from "../models/codingSubmission.model.js";
import TechnicalQuiz from "../models/technicalQuiz.model.js";
import AssessmentResult from "../models/assessmentResult.model.js";
import AIInsights from "../models/aiInsights.model.js";
import UnifiedInterviewSession from "../models/unifiedInterviewSession.model.js";
import CreditTransaction from "../models/creditTransaction.model.js";

/**
 * Persistence adapter:
 * - Uses MongoDB via Mongoose models whenever mongoose.connection.readyState === 1.
 * - Falls back cleanly to a strictly userId-isolated in-memory store when MONGODB_URL is unconfigured in local preview.
 */

export const isDbConnected = () => mongoose.connection.readyState === 1;

const mem = {
    users: new Map(),
    interviews: new Map(),
    codingAssessments: new Map(),
    codingSubmissions: new Map(),
    technicalQuizzes: new Map(),
    assessmentResults: new Map(),
    aiInsights: new Map(),
    unifiedSessions: new Map(),
    creditTransactions: new Map(),
};

const newId = () => crypto.randomBytes(12).toString("hex");
const clone = (v) => (v ? JSON.parse(JSON.stringify(v)) : null);

export const toSafeUser = (doc) => {
    if (!doc) return null;
    const raw = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
    delete raw.passwordHash;
    delete raw.__v;
    return raw;
};

export const store = {
    // ---- Users ----
    async findUserById(userId) {
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(userId)) return null;
            const user = await User.findById(userId);
            return toSafeUser(user);
        }
        return toSafeUser(clone(mem.users.get(String(userId)) || null));
    },

    async findUserByEmail(email, { includePassword = false } = {}) {
        const normalized = String(email).trim().toLowerCase();
        if (isDbConnected()) {
            const query = User.findOne({ email: normalized });
            if (includePassword) {
                query.select("+passwordHash");
            }
            const user = await query;
            if (!user) return null;
            return includePassword ? user : toSafeUser(user);
        }
        const found = [...mem.users.values()].find((u) => u.email === normalized) || null;
        if (!found) return null;
        return includePassword ? clone(found) : toSafeUser(clone(found));
    },

    async createUser({ name, email, passwordHash }) {
        const normalized = String(email).trim().toLowerCase();
        const trimmedName = String(name).trim();
        if (isDbConnected()) {
            const user = await User.create({
                name: trimmedName,
                email: normalized,
                passwordHash,
            });
            return toSafeUser(user);
        }
        const doc = {
            _id: newId(),
            name: trimmedName,
            email: normalized,
            passwordHash,
            credits: 100,
            targetRole: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mem.users.set(doc._id, clone(doc));
        return toSafeUser(clone(doc));
    },

    async updateUserTargetRole(userId, targetRole) {
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(userId)) return null;
            const updated = await User.findByIdAndUpdate(
                userId,
                { $set: { targetRole } },
                { new: true }
            );
            return toSafeUser(updated);
        }
        const existing = mem.users.get(String(userId)) || {
            _id: String(userId),
            name: "Candidate",
            email: "",
            credits: 100,
        };
        existing.targetRole = targetRole;
        mem.users.set(String(userId), existing);
        return toSafeUser(clone(existing));
    },

    async updateUserThemePreference(userId, themePreference) {
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(userId)) return null;
            const updated = await User.findByIdAndUpdate(
                userId,
                { $set: { themePreference } },
                { new: true }
            );
            return toSafeUser(updated);
        }
        const existing = mem.users.get(String(userId)) || {
            _id: String(userId),
            name: "Candidate",
            email: "",
            credits: 100,
        };
        existing.themePreference = themePreference;
        mem.users.set(String(userId), existing);
        return toSafeUser(clone(existing));
    },

    // ---- Interviews (read latest for centralized report) ----
    async getLatestCompletedInterview(userId) {
        if (isDbConnected()) {
            const completed = await Interview.findOne({
                userId,
                status: "completed",
            }).sort({ createdAt: -1 });
            if (completed) return completed;
            return Interview.findOne({ userId }).sort({ createdAt: -1 });
        }
        const items = [...mem.interviews.values()]
            .filter((i) => String(i.userId) === String(userId))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return clone(items.find((i) => i.status === "completed") || items[0] || null);
    },

    // ---- Coding Assessments ----
    async createCodingAssessment(payload) {
        if (isDbConnected()) {
            return CodingAssessment.create(payload);
        }
        const doc = {
            ...payload,
            _id: newId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mem.codingAssessments.set(doc._id, clone(doc));
        return clone(doc);
    },

    async findCodingAssessmentForUser(assessmentId, userId) {
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(assessmentId)) return null;
            return CodingAssessment.findOne({ _id: assessmentId, userId });
        }
        const doc = mem.codingAssessments.get(String(assessmentId));
        if (!doc || String(doc.userId) !== String(userId)) return null;
        return clone(doc);
    },

    async saveCodingAssessment(doc) {
        if (isDbConnected() && typeof doc.save === "function") {
            return doc.save();
        }
        doc.updatedAt = new Date().toISOString();
        mem.codingAssessments.set(String(doc._id), clone(doc));
        return clone(doc);
    },

    async listCodingAssessmentsForUser(userId) {
        if (isDbConnected()) {
            return CodingAssessment.find({ userId }).sort({ createdAt: -1 });
        }
        return [...mem.codingAssessments.values()]
            .filter((a) => String(a.userId) === String(userId))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(clone);
    },

    async getLatestCompletedCodingAssessment(userId) {
        if (isDbConnected()) {
            return CodingAssessment.findOne({
                userId,
                status: "completed",
            }).sort({ completedAt: -1, createdAt: -1 });
        }
        const items = [...mem.codingAssessments.values()]
            .filter((a) => String(a.userId) === String(userId) && a.status === "completed")
            .sort((a, b) => new Date(b.completedAt || b.createdAt) - new Date(a.completedAt || a.createdAt));
        return clone(items[0] || null);
    },

    // ---- Coding Submissions ----
    async createCodingSubmission(payload) {
        if (isDbConnected()) {
            return CodingSubmission.create(payload);
        }
        const doc = {
            ...payload,
            _id: newId(),
            submittedAt: new Date().toISOString(),
        };
        mem.codingSubmissions.set(doc._id, clone(doc));
        return clone(doc);
    },

    // ---- Technical Quizzes ----
    async createTechnicalQuiz(payload) {
        if (isDbConnected()) {
            return TechnicalQuiz.create(payload);
        }
        const doc = {
            ...payload,
            _id: newId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mem.technicalQuizzes.set(doc._id, clone(doc));
        return clone(doc);
    },

    async findTechnicalQuizForUser(quizId, userId) {
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(quizId)) return null;
            return TechnicalQuiz.findOne({ _id: quizId, userId });
        }
        const doc = mem.technicalQuizzes.get(String(quizId));
        if (!doc || String(doc.userId) !== String(userId)) return null;
        return clone(doc);
    },

    async saveTechnicalQuiz(doc) {
        if (isDbConnected() && typeof doc.save === "function") {
            return doc.save();
        }
        doc.updatedAt = new Date().toISOString();
        mem.technicalQuizzes.set(String(doc._id), clone(doc));
        return clone(doc);
    },

    async listTechnicalQuizzesForUser(userId) {
        if (isDbConnected()) {
            return TechnicalQuiz.find({ userId }).sort({ createdAt: -1 });
        }
        return [...mem.technicalQuizzes.values()]
            .filter((q) => String(q.userId) === String(userId))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(clone);
    },

    async getLatestCompletedQuiz(userId) {
        if (isDbConnected()) {
            return TechnicalQuiz.findOne({
                userId,
                status: "completed",
            }).sort({ completedAt: -1, createdAt: -1 });
        }
        const items = [...mem.technicalQuizzes.values()]
            .filter((q) => String(q.userId) === String(userId) && q.status === "completed")
            .sort((a, b) => new Date(b.completedAt || b.createdAt) - new Date(a.completedAt || a.createdAt));
        return clone(items[0] || null);
    },

    // ---- Centralized Assessment Results ----
    async createAssessmentResult(payload) {
        if (isDbConnected()) {
            return AssessmentResult.create(payload);
        }
        const doc = {
            ...payload,
            _id: newId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mem.assessmentResults.set(doc._id, clone(doc));
        return clone(doc);
    },

    async listAssessmentResultsForUser(userId) {
        if (isDbConnected()) {
            return AssessmentResult.find({ userId }).sort({ createdAt: -1 });
        }
        return [...mem.assessmentResults.values()]
            .filter((r) => String(r.userId) === String(userId))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(clone);
    },

    async findAssessmentResultForUser(resultId, userId) {
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(resultId)) return null;
            return AssessmentResult.findOne({ _id: resultId, userId });
        }
        const doc = mem.assessmentResults.get(String(resultId));
        if (!doc || String(doc.userId) !== String(userId)) return null;
        return clone(doc);
    },

    // ---- AI Insights ----
    async saveAiInsights(payload) {
        if (isDbConnected()) {
            return AIInsights.create(payload);
        }
        const doc = {
            ...payload,
            _id: newId(),
            generatedAt: new Date().toISOString(),
        };
        mem.aiInsights.set(doc._id, clone(doc));
        return clone(doc);
    },

    // ---- Unified Interview Sessions ----
    async getNextSessionNumberForUser(userId) {
        if (isDbConnected()) {
            const count = await UnifiedInterviewSession.countDocuments({ userId });
            return count + 1;
        }
        const count = [...mem.unifiedSessions.values()].filter(
            (s) => String(s.userId) === String(userId)
        ).length;
        return count + 1;
    },

    async findUnifiedSessionByIdempotencyKey(userId, idempotencyKey) {
        if (!idempotencyKey) return null;
        if (isDbConnected()) {
            return UnifiedInterviewSession.findOne({ userId, idempotencyKey });
        }
        const found = [...mem.unifiedSessions.values()].find(
            (s) => String(s.userId) === String(userId) && s.idempotencyKey === idempotencyKey
        );
        return clone(found || null);
    },

    async createUnifiedSession(payload) {
        if (isDbConnected()) {
            return UnifiedInterviewSession.create(payload);
        }
        const doc = {
            ...payload,
            _id: newId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mem.unifiedSessions.set(doc._id, clone(doc));
        return clone(doc);
    },

    async findUnifiedSessionForUser(sessionId, userId) {
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(sessionId)) return null;
            return UnifiedInterviewSession.findOne({ _id: sessionId, userId });
        }
        const doc = mem.unifiedSessions.get(String(sessionId));
        if (!doc || String(doc.userId) !== String(userId)) return null;
        return clone(doc);
    },

    async saveUnifiedSession(doc) {
        if (isDbConnected() && typeof doc.save === "function") {
            return doc.save();
        }
        doc.updatedAt = new Date().toISOString();
        mem.unifiedSessions.set(String(doc._id), clone(doc));
        return clone(doc);
    },

    async listUnifiedSessionsForUser(userId, { page = 1, limit = 10, status = "all", search = "" } = {}) {
        const safePage = Math.max(1, Number(page) || 1);
        const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
        const q = String(search || "").trim().toLowerCase();

        if (isDbConnected()) {
            const filter = { userId };
            if (status === "completed") {
                filter.status = "completed";
            } else if (status === "in_progress") {
                filter.status = {
                    $in: ["initialized", "analyzing_resume", "verbal_interview", "dsa_assessment", "technical_quiz", "generating_report"],
                };
            } else if (status === "failed") {
                filter.status = { $in: ["failed", "abandoned"] };
            }
            if (q) {
                const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                filter.$or = [
                    { targetRole: { $regex: escaped, $options: "i" } },
                    { "resumeFile.originalName": { $regex: escaped, $options: "i" } },
                ];
            }

            const [items, total] = await Promise.all([
                UnifiedInterviewSession.find(filter)
                    .sort({ createdAt: -1 })
                    .skip((safePage - 1) * safeLimit)
                    .limit(safeLimit),
                UnifiedInterviewSession.countDocuments(filter),
            ]);

            return {
                items,
                total,
                page: safePage,
                limit: safeLimit,
                totalPages: Math.max(1, Math.ceil(total / safeLimit)),
            };
        }

        let list = [...mem.unifiedSessions.values()]
            .filter((s) => String(s.userId) === String(userId))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        if (status === "completed") {
            list = list.filter((s) => s.status === "completed");
        } else if (status === "in_progress") {
            list = list.filter((s) =>
                ["initialized", "analyzing_resume", "verbal_interview", "dsa_assessment", "technical_quiz", "generating_report"].includes(s.status)
            );
        } else if (status === "failed") {
            list = list.filter((s) => ["failed", "abandoned"].includes(s.status));
        }

        if (q) {
            list = list.filter(
                (s) =>
                    (s.targetRole || "").toLowerCase().includes(q) ||
                    (s.resumeFile?.originalName || "").toLowerCase().includes(q)
            );
        }

        const total = list.length;
        const start = (safePage - 1) * safeLimit;
        return {
            items: list.slice(start, start + safeLimit).map(clone),
            total,
            page: safePage,
            limit: safeLimit,
            totalPages: Math.max(1, Math.ceil(total / safeLimit)),
        };
    },

    async getAllUnifiedSessionsSummaryForUser(userId) {
        if (isDbConnected()) {
            return UnifiedInterviewSession.find({ userId })
                .sort({ createdAt: -1 })
                .select(
                    "sessionNumber targetRole experienceLevel programmingLanguage resumeFile currentStage status overallScore verbalInterview.score dsaScore quizScore creditsDeducted refunded finalReport.readinessLevel startedAt completedAt createdAt"
                );
        }
        return [...mem.unifiedSessions.values()]
            .filter((s) => String(s.userId) === String(userId))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(clone);
    },

    async findActiveIncompleteSession(userId) {
        const activeStatuses = [
            "initialized",
            "analyzing_resume",
            "verbal_interview",
            "dsa_assessment",
            "technical_quiz",
            "generating_report",
        ];
        if (isDbConnected()) {
            return UnifiedInterviewSession.findOne({
                userId,
                status: { $in: activeStatuses },
            }).sort({ createdAt: -1 });
        }
        const found = [...mem.unifiedSessions.values()]
            .filter((s) => String(s.userId) === String(userId) && activeStatuses.includes(s.status))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        return clone(found || null);
    },

    // ---- Credit Transactions (in-memory preview fallback) ----
    async deductCreditsInMemory({ userId, sessionId, idempotencyKey, amount }) {
        const user = mem.users.get(String(userId));
        if (!user) {
            return { ok: false, code: "USER_NOT_FOUND", message: "User account not found." };
        }
        if ((user.credits ?? 0) < amount) {
            return {
                ok: false,
                code: "INSUFFICIENT_CREDITS",
                currentBalance: user.credits ?? 0,
                requiredCredits: amount,
                message: `Insufficient credits. A unified interview requires ${amount} credits (you have ${user.credits ?? 0}).`,
            };
        }
        const balanceBefore = user.credits;
        user.credits -= amount;
        const balanceAfter = user.credits;
        const tx = {
            _id: newId(),
            userId: String(userId),
            sessionId: String(sessionId),
            idempotencyKey,
            type: "deduction",
            amount,
            balanceBefore,
            balanceAfter,
            status: "completed",
            createdAt: new Date().toISOString(),
        };
        mem.creditTransactions.set(tx._id, tx);
        return { ok: true, transaction: tx, balanceBefore, balanceAfter, amountDeducted: amount };
    },

    async refundCreditsInMemory({ userId, sessionId, amount, reason }) {
        const session = mem.unifiedSessions.get(String(sessionId));
        if (!session || String(session.userId) !== String(userId) || session.refunded || !session.creditsDeducted) {
            const user = mem.users.get(String(userId));
            return { refunded: false, balanceAfter: user?.credits ?? 0 };
        }
        session.refunded = true;
        session.creditsDeducted = 0;
        session.status = "failed";
        session.failureReason = reason;
        mem.unifiedSessions.set(String(sessionId), session);

        const user = mem.users.get(String(userId));
        if (user) {
            user.credits = (user.credits ?? 0) + amount;
        }
        const tx = {
            _id: newId(),
            userId: String(userId),
            sessionId: String(sessionId),
            type: "refund",
            amount,
            status: "completed",
            reason,
            createdAt: new Date().toISOString(),
        };
        mem.creditTransactions.set(tx._id, tx);
        return { refunded: true, amountRefunded: amount, balanceAfter: user?.credits ?? amount };
    },
};

