import mongoose from "mongoose";

const quizQuestionSchema = new mongoose.Schema(
    {
        questionIndex: { type: Number, required: true },
        statement: { type: String, required: true },
        options: {
            type: [String],
            validate: [(arr) => arr.length === 4, "Each quiz question must have 4 options"],
            required: true,
        },
        correctOptionIndex: { type: Number, required: true, min: 0, max: 3 },
        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            default: "Medium",
        },
        topic: { type: String, required: true },
        explanation: { type: String, default: "" },
    },
    { _id: false }
);

const topicPerformanceSchema = new mongoose.Schema(
    {
        topic: { type: String, required: true },
        correct: { type: Number, required: true },
        total: { type: Number, required: true },
        percentage: { type: Number, required: true },
    },
    { _id: false }
);

const technicalQuizSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        unifiedSessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UnifiedInterviewSession",
            default: null,
            index: true,
        },
        targetRole: { type: String, required: true },
        questions: [quizQuestionSchema],
        selectedAnswers: {
            type: [Number],
            default: () => Array(10).fill(-1),
        },
        status: {
            type: String,
            enum: ["in_progress", "completed"],
            default: "in_progress",
        },
        totalQuestions: { type: Number, default: 10 },
        correctAnswers: { type: Number, default: 0 },
        incorrectAnswers: { type: Number, default: 0 },
        unansweredQuestions: { type: Number, default: 0 },
        score: { type: Number, default: 0 },
        percentage: { type: Number, default: 0 },
        topicBreakdown: [topicPerformanceSchema],
        aiEvaluation: {
            summary: { type: String, default: "" },
            strengths: [{ type: String }],
            weaknesses: [{ type: String }],
            recommendations: [{ type: String }],
        },
        completedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

const TechnicalQuiz = mongoose.model("TechnicalQuiz", technicalQuizSchema);

export default TechnicalQuiz;
