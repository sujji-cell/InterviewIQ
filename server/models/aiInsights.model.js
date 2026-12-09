import mongoose from "mongoose";

const aiInsightsSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        assessmentId: {
            type: String,
            required: true,
            index: true,
        },
        module: {
            type: String,
            enum: ["dsa", "quiz", "centralized"],
            required: true,
        },
        feedback: { type: String, default: "" },
        strengths: [{ type: String }],
        weaknesses: [{ type: String }],
        recommendations: [{ type: String }],
        generatedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

const AIInsights = mongoose.model("AIInsights", aiInsightsSchema);

export default AIInsights;
