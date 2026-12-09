import mongoose from "mongoose";
import User from "../models/user.model.js";
import CreditTransaction from "../models/creditTransaction.model.js";
import UnifiedInterviewSession from "../models/unifiedInterviewSession.model.js";
import { isDbConnected, store } from "./dataStore.service.js";

export const UNIFIED_INTERVIEW_COST = 50;

/**
 * Atomically deducts exactly 50 credits for a unified interview session.
 * Single-document conditional $gte + $inc guarantees two simultaneous requests
 * cannot overspend a 50-credit balance.
 */
export async function deductInterviewCreditsAtomically({
    userId,
    sessionId,
    idempotencyKey,
}) {
    if (isDbConnected()) {
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return { ok: false, code: "USER_NOT_FOUND", message: "User account not found." };
        }

        const updatedUser = await User.findOneAndUpdate(
            { _id: userId, credits: { $gte: UNIFIED_INTERVIEW_COST } },
            { $inc: { credits: -UNIFIED_INTERVIEW_COST } },
            { new: true }
        );

        if (!updatedUser) {
            const existing = await User.findById(userId).select("credits");
            if (!existing) {
                return { ok: false, code: "USER_NOT_FOUND", message: "User account not found." };
            }
            return {
                ok: false,
                code: "INSUFFICIENT_CREDITS",
                currentBalance: existing.credits ?? 0,
                requiredCredits: UNIFIED_INTERVIEW_COST,
                message: `Insufficient credits. A unified interview requires ${UNIFIED_INTERVIEW_COST} credits (you have ${existing.credits ?? 0}).`,
            };
        }

        const balanceAfter = updatedUser.credits;
        const balanceBefore = balanceAfter + UNIFIED_INTERVIEW_COST;

        const tx = await CreditTransaction.create({
            userId,
            sessionId,
            idempotencyKey: idempotencyKey || undefined,
            type: "deduction",
            amount: UNIFIED_INTERVIEW_COST,
            balanceBefore,
            balanceAfter,
            status: "completed",
            reason: "Unified Technical Interview Session (Resume + Verbal + DSA + Quiz)",
        });

        return {
            ok: true,
            transaction: tx,
            balanceBefore,
            balanceAfter,
            amountDeducted: UNIFIED_INTERVIEW_COST,
        };
    }

    // In-memory preview fallback (atomic in single-threaded Node event loop)
    return store.deductCreditsInMemory({
        userId,
        sessionId,
        idempotencyKey,
        amount: UNIFIED_INTERVIEW_COST,
    });
}

/**
 * Idempotent credit refund: flips refunded=false -> true atomically on the session
 * before crediting the user back, making duplicate refunds impossible.
 */
export async function refundInterviewCreditsOnce({ userId, sessionId, reason }) {
    const safeReason = String(reason || "Interview initialization failed").slice(0, 300);

    if (isDbConnected()) {
        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            !mongoose.Types.ObjectId.isValid(sessionId)
        ) {
            return { refunded: false };
        }

        const flippedSession = await UnifiedInterviewSession.findOneAndUpdate(
            {
                _id: sessionId,
                userId,
                refunded: false,
                creditsDeducted: { $gt: 0 },
            },
            {
                $set: {
                    refunded: true,
                    creditsDeducted: 0,
                    status: "failed",
                    failureReason: safeReason,
                },
            },
            { new: true }
        );

        if (!flippedSession) {
            const currentUser = await User.findById(userId).select("credits");
            return {
                refunded: false,
                balanceAfter: currentUser?.credits ?? 0,
            };
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $inc: { credits: UNIFIED_INTERVIEW_COST } },
            { new: true }
        );

        const balanceAfter = updatedUser?.credits ?? UNIFIED_INTERVIEW_COST;
        const balanceBefore = Math.max(0, balanceAfter - UNIFIED_INTERVIEW_COST);

        await CreditTransaction.findOneAndUpdate(
            { sessionId, type: "deduction" },
            { $set: { status: "refunded", refundedAt: new Date() } }
        );

        try {
            await CreditTransaction.create({
                userId,
                sessionId,
                type: "refund",
                amount: UNIFIED_INTERVIEW_COST,
                balanceBefore,
                balanceAfter,
                status: "completed",
                reason: `Automatic refund: ${safeReason}`,
            });
        } catch (err) {
            // Unique index on { sessionId, type: "refund" } guarantees no duplicate refund record
            if (err?.code !== 11000) {
                console.error("[credits] Failed to write refund transaction:", err.message);
            }
        }

        return {
            refunded: true,
            amountRefunded: UNIFIED_INTERVIEW_COST,
            balanceAfter,
        };
    }

    return store.refundCreditsInMemory({
        userId,
        sessionId,
        amount: UNIFIED_INTERVIEW_COST,
        reason: safeReason,
    });
}
