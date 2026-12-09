import mongoose from "mongoose";

const assessmentQuestionStateSchema = new mongoose.Schema(
    {
        questionSlug: { type: String, required: true },
        title: { type: String, required: true },
        difficulty: {
            type: String,
            enum: ["Easy", "Easy-Medium", "Medium"],
            required: true,
        },
        topic: { type: String, required: true },
        savedCode: {
            javascript: { type: String, default: "" },
            python: { type: String, default: "" },
            java: { type: String, default: "" },
            cpp: { type: String, default: "" },
        },
        lastLanguage: {
            type: String,
            enum: ["javascript", "python", "java", "cpp"],
            default: "javascript",
        },
        attempted: { type: Boolean, default: false },
        submitted: { type: Boolean, default: false },
        bestTestCasesPassed: { type: Number, default: 0 },
        totalTestCases: { type: Number, default: 4 },
        lastExecutionStatus: { type: String, default: "Not Submitted" },
        lastExecutionTime: { type: Number, default: 0 },
        lastMemoryUsage: { type: Number, default: 0 },
        lastSubmittedCode: { type: String, default: "" },
        lastTestResults: [
            {
                testCaseNumber: Number,
                passed: Boolean,
                status: String,
                executionTime: Number,
                memoryUsage: Number,
                isHidden: Boolean,
            },
        ],
    },
    { _id: false }
);

const codingAssessmentSchema = new mongoose.Schema(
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
        targetRole: { type: String, default: "" },
        programmingLanguage: {
            type: String,
            enum: ["javascript", "python", "java", "cpp"],
            default: "javascript",
        },
        questions: [assessmentQuestionStateSchema],
        startedAt: { type: Date, default: Date.now },
        completedAt: { type: Date, default: null },
        durationSeconds: { type: Number, default: 2700 },
        status: {
            type: String,
            enum: ["in_progress", "completed"],
            default: "in_progress",
        },
        totalScore: { type: Number, default: 0 },
        maxScore: { type: Number, default: 100 },
        totalTestCasesPassed: { type: Number, default: 0 },
        totalTestCasesCount: { type: Number, default: 12 },
        aiEvaluation: {
            summary: { type: String, default: "" },
            strengths: [{ type: String }],
            mistakes: [{ type: String }],
            optimizations: [{ type: String }],
            topicsToPractice: [{ type: String }],
            questionReviews: [
                {
                    questionSlug: String,
                    title: String,
                    topic: String,
                    timeComplexity: String,
                    spaceComplexity: String,
                    approachQuality: String,
                    feedback: String,
                },
            ],
        },
    },
    { timestamps: true }
);

const CodingAssessment = mongoose.model("CodingAssessment", codingAssessmentSchema);

export default CodingAssessment;
