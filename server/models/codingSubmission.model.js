import mongoose from "mongoose";

const codingSubmissionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        assessmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CodingAssessment",
            required: true,
            index: true,
        },
        unifiedSessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UnifiedInterviewSession",
            default: null,
            index: true,
        },
        questionSlug: { type: String, required: true },
        sourceCode: { type: String, required: true },
        language: {
            type: String,
            enum: ["javascript", "python", "java", "cpp"],
            required: true,
        },
        mode: {
            type: String,
            enum: ["run", "submit"],
            default: "submit",
        },
        testCasesPassed: { type: Number, default: 0 },
        totalTestCases: { type: Number, default: 4 },
        executionStatus: { type: String, required: true },
        executionTime: { type: Number, default: 0 },
        memoryUsage: { type: Number, default: 0 },
        submittedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

const CodingSubmission = mongoose.model("CodingSubmission", codingSubmissionSchema);

export default CodingSubmission;
