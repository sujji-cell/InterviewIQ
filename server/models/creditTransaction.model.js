import mongoose from "mongoose";

const creditTransactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UnifiedInterviewSession",
            required: true,
            index: true,
        },
        idempotencyKey: {
            type: String,
            default: undefined,
        },
        type: {
            type: String,
            enum: ["deduction", "refund"],
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        balanceBefore: {
            type: Number,
            required: true,
        },
        balanceAfter: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            enum: ["completed", "refunded"],
            default: "completed",
        },
        reason: {
            type: String,
            default: "",
        },
        refundedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

// Prevent duplicate deductions or duplicate refunds for the same interview session
creditTransactionSchema.index({ sessionId: 1, type: 1 }, { unique: true });

const CreditTransaction = mongoose.model("CreditTransaction", creditTransactionSchema);

export default CreditTransaction;
