import mongoose from "mongoose";

const roadmapItemSchema = new mongoose.Schema(
    {
        priority: { type: Number, required: true },
        area: { type: String, required: true },
        title: { type: String, required: true },
        action: { type: String, required: true },
        recommendedTopics: [{ type: String }],
    },
    { _id: false }
);

const assessmentResultSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        targetRole: { type: String, default: "" },
        interviewId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Interview",
            default: null,
        },
        codingAssessmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CodingAssessment",
            default: null,
        },
        quizId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TechnicalQuiz",
            default: null,
        },
        resumeInterviewScore: { type: Number, default: 0 }, // normalized 0-100
        dsaScore: { type: Number, default: 0 }, // normalized 0-100
        quizScore: { type: Number, default: 0 }, // normalized 0-100
        overallScore: { type: Number, default: 0 }, // weighted 0-100
        completionCount: { type: Number, default: 0 }, // 0..3
        readinessLevel: {
            type: String,
            enum: ["Beginner", "Developing", "Intermediate", "Interview Ready"],
            default: "Beginner",
        },
        readinessReason: { type: String, default: "" },
        strengths: [{ type: String }],
        weaknesses: [{ type: String }],
        moduleInsights: {
            resume: [{ type: String }],
            dsa: [{ type: String }],
            quiz: [{ type: String }],
        },
        improvementRoadmap: [roadmapItemSchema],
    },
    { timestamps: true }
);

const AssessmentResult = mongoose.model("AssessmentResult", assessmentResultSchema);

export default AssessmentResult;
