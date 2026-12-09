import {
    computeReadinessLevel,
    generateCentralizedInsights,
} from "../services/aiAssessment.service.js";
import { store } from "../services/dataStore.service.js";

export const getAssessmentSummary = async (req, res) => {
    try {
        const [user, interview, codingAssessment, quiz, reports] = await Promise.all([
            store.findUserById(req.userId),
            store.getLatestCompletedInterview(req.userId),
            store.getLatestCompletedCodingAssessment(req.userId),
            store.getLatestCompletedQuiz(req.userId),
            store.listAssessmentResultsForUser(req.userId),
        ]);

        const resumeScore = interview ? Math.round((Number(interview.finalScore) || 0) * 10) : 0;
        const dsaScore = codingAssessment ? Math.round(Number(codingAssessment.totalScore) || 0) : 0;
        const quizScore = quiz ? Math.round(Number(quiz.percentage) || 0) : 0;

        const readiness = computeReadinessLevel({
            resumeScore,
            dsaScore,
            quizScore,
            hasResume: Boolean(interview),
            hasDsa: Boolean(codingAssessment),
            hasQuiz: Boolean(quiz),
        });

        return res.status(200).json({
            targetRole: user?.targetRole || quiz?.targetRole || interview?.role || "",
            modules: {
                resumeInterview: interview
                    ? {
                          id: interview._id,
                          role: interview.role,
                          mode: interview.mode,
                          scoreOutOf10: Number(interview.finalScore || 0),
                          scorePercent: resumeScore,
                          status: interview.status,
                          completedAt: interview.updatedAt || interview.createdAt,
                      }
                    : null,
                dsaCoding: codingAssessment
                    ? {
                          id: codingAssessment._id,
                          scorePercent: dsaScore,
                          testCasesPassed: codingAssessment.totalTestCasesPassed,
                          totalTestCases: codingAssessment.totalTestCasesCount,
                          language: codingAssessment.programmingLanguage,
                          topics: (codingAssessment.questions || []).map((q) => q.topic),
                          completedAt: codingAssessment.completedAt,
                      }
                    : null,
                technicalQuiz: quiz
                    ? {
                          id: quiz._id,
                          targetRole: quiz.targetRole,
                          score: quiz.score,
                          totalQuestions: quiz.totalQuestions || 10,
                          scorePercent: quizScore,
                          topicBreakdown: quiz.topicBreakdown || [],
                          completedAt: quiz.completedAt,
                      }
                    : null,
            },
            readiness,
            latestReport: reports[0] || null,
            reportHistoryCount: reports.length,
        });
    } catch (error) {
        console.error("[assessment] Summary error:", error);
        return res.status(500).json({ message: "Failed to load assessment summary." });
    }
};

export const generateCentralizedReport = async (req, res) => {
    try {
        const [user, interview, codingAssessment, quiz] = await Promise.all([
            store.findUserById(req.userId),
            store.getLatestCompletedInterview(req.userId),
            store.getLatestCompletedCodingAssessment(req.userId),
            store.getLatestCompletedQuiz(req.userId),
        ]);

        if (!interview && !codingAssessment && !quiz) {
            return res.status(400).json({
                message:
                    "Complete at least one assessment (Resume Interview, DSA Coding, or Technical Quiz) before generating a centralized performance report.",
            });
        }

        const targetRole =
            (typeof req.body?.targetRole === "string" && req.body.targetRole.trim().slice(0, 80)) ||
            user?.targetRole ||
            quiz?.targetRole ||
            interview?.role ||
            "Software Engineer";

        const resumeInterviewScore = interview
            ? Math.round((Number(interview.finalScore) || 0) * 10)
            : 0;
        const dsaScore = codingAssessment
            ? Math.round(Number(codingAssessment.totalScore) || 0)
            : 0;
        const quizScore = quiz ? Math.round(Number(quiz.percentage) || 0) : 0;

        const readiness = computeReadinessLevel({
            resumeScore: resumeInterviewScore,
            dsaScore,
            quizScore,
            hasResume: Boolean(interview),
            hasDsa: Boolean(codingAssessment),
            hasQuiz: Boolean(quiz),
        });

        const insights = await generateCentralizedInsights({
            targetRole,
            interview,
            codingAssessment,
            quiz,
            scores: { resumeInterviewScore, dsaScore, quizScore },
            readiness,
        });

        const report = await store.createAssessmentResult({
            userId: req.userId,
            targetRole,
            interviewId: interview?._id || null,
            codingAssessmentId: codingAssessment?._id || null,
            quizId: quiz?._id || null,
            resumeInterviewScore,
            dsaScore,
            quizScore,
            overallScore: readiness.overallScore,
            completionCount: readiness.completionCount,
            readinessLevel: readiness.readinessLevel,
            readinessReason: readiness.readinessReason,
            strengths: insights.strengths,
            weaknesses: insights.weaknesses,
            moduleInsights: insights.moduleInsights,
            improvementRoadmap: insights.improvementRoadmap,
        });

        await store.saveAiInsights({
            userId: req.userId,
            assessmentId: String(report._id),
            module: "centralized",
            feedback: readiness.readinessReason,
            strengths: insights.strengths,
            weaknesses: insights.weaknesses,
            recommendations: insights.improvementRoadmap.map((r) => `${r.title}: ${r.action}`),
        });

        return res.status(201).json(report);
    } catch (error) {
        console.error("[assessment] Generate centralized report error:", error);
        return res.status(500).json({ message: "Failed to generate centralized performance report." });
    }
};

export const listCentralizedReports = async (req, res) => {
    try {
        const reports = await store.listAssessmentResultsForUser(req.userId);
        return res.status(200).json(reports);
    } catch (error) {
        console.error("[assessment] List reports error:", error);
        return res.status(500).json({ message: "Failed to load past performance reports." });
    }
};

export const getCentralizedReportById = async (req, res) => {
    try {
        const report = await store.findAssessmentResultForUser(req.params.id, req.userId);
        if (!report) {
            return res.status(404).json({ message: "Assessment report not found." });
        }
        return res.status(200).json(report);
    } catch (error) {
        console.error("[assessment] Get report error:", error);
        return res.status(500).json({ message: "Failed to load assessment report." });
    }
};
