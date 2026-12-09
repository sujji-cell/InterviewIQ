import mongoose from "mongoose";

const verbalQuestionSchema = new mongoose.Schema(
    {
        question: { type: String, required: true },
        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "medium",
        },
        timeLimit: { type: Number, default: 90 },
        answer: { type: String, default: "" },
        feedback: { type: String, default: "" },
        score: { type: Number, default: 0 },
        confidence: { type: Number, default: 0 },
        communication: { type: Number, default: 0 },
        correctness: { type: Number, default: 0 },
        timeTaken: { type: Number, default: 0 },
        evaluated: { type: Boolean, default: false },
        answeredAt: { type: Date, default: null },
    },
    { _id: false }
);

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

const unifiedInterviewSessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        sessionNumber: {
            type: Number,
            default: 1,
        },
        idempotencyKey: {
            type: String,
            default: undefined,
        },
        targetRole: {
            type: String,
            required: true,
            trim: true,
        },
        experienceLevel: {
            type: String,
            default: "Mid-Level (2–4 years)",
            trim: true,
        },
        programmingLanguage: {
            type: String,
            enum: ["javascript", "python", "java", "cpp"],
            default: "javascript",
        },
        resumeFile: {
            originalName: { type: String, default: "" },
            mimeType: { type: String, default: "application/pdf" },
            sizeBytes: { type: Number, default: 0 },
            uploadedAt: { type: Date, default: Date.now },
        },
        resumeText: {
            type: String,
            default: "",
        },
        resumeAnalysis: {
            summary: { type: String, default: "" },
            detectedRole: { type: String, default: "" },
            detectedExperience: { type: String, default: "" },
            technicalSkills: [{ type: String }],
            programmingLanguages: [{ type: String }],
            frameworks: [{ type: String }],
            tools: [{ type: String }],
            projects: [{ type: String }],
            workExperience: [{ type: String }],
            education: [{ type: String }],
            keyConcepts: [{ type: String }],
        },
        currentStage: {
            type: String,
            enum: [
                "resume_analysis",
                "verbal_interview",
                "dsa_assessment",
                "technical_quiz",
                "final_report",
            ],
            default: "resume_analysis",
        },
        status: {
            type: String,
            enum: [
                "initialized",
                "analyzing_resume",
                "verbal_interview",
                "dsa_assessment",
                "technical_quiz",
                "generating_report",
                "completed",
                "failed",
                "abandoned",
            ],
            default: "initialized",
            index: true,
        },
        verbalInterview: {
            questions: [verbalQuestionSchema],
            currentQuestionIndex: { type: Number, default: 0 },
            completed: { type: Boolean, default: false },
            score: { type: Number, default: 0 }, // 0–100
            confidence: { type: Number, default: 0 }, // 0–10
            communication: { type: Number, default: 0 }, // 0–10
            correctness: { type: Number, default: 0 }, // 0–10
            strengths: [{ type: String }],
            weaknesses: [{ type: String }],
            completedAt: { type: Date, default: null },
        },
        dsaAssessmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CodingAssessment",
            default: null,
        },
        dsaScore: {
            type: Number,
            default: 0, // 0–100
        },
        dsaCompleted: {
            type: Boolean,
            default: false,
        },
        dsaCompletedAt: {
            type: Date,
            default: null,
        },
        technicalQuizId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TechnicalQuiz",
            default: null,
        },
        quizScore: {
            type: Number,
            default: 0, // 0–100
        },
        quizCompleted: {
            type: Boolean,
            default: false,
        },
        quizCompletedAt: {
            type: Date,
            default: null,
        },
        overallScore: {
            type: Number,
            default: 0, // 0–100 weighted (30% Verbal + 40% DSA + 30% Quiz)
        },
        finalReport: {
            overallScore: { type: Number, default: 0 },
            verbalScore: { type: Number, default: 0 },
            dsaScore: { type: Number, default: 0 },
            quizScore: { type: Number, default: 0 },
            weights: {
                verbal: { type: Number, default: 0.3 },
                dsa: { type: Number, default: 0.4 },
                quiz: { type: Number, default: 0.3 },
            },
            readinessLevel: {
                type: String,
                enum: ["Beginner", "Developing", "Intermediate", "Interview Ready"],
                default: "Beginner",
            },
            readinessReason: { type: String, default: "" },
            incompleteStages: [{ type: String }],
            verbalReport: {
                score: { type: Number, default: 0 },
                confidence: { type: Number, default: 0 },
                communication: { type: Number, default: 0 },
                correctness: { type: Number, default: 0 },
                explanationQuality: { type: String, default: "" },
                strengths: [{ type: String }],
                weaknesses: [{ type: String }],
            },
            dsaReport: {
                score: { type: Number, default: 0 },
                language: { type: String, default: "javascript" },
                testCasesPassed: { type: Number, default: 0 },
                totalTestCases: { type: Number, default: 12 },
                summary: { type: String, default: "" },
                strengths: [{ type: String }],
                mistakes: [{ type: String }],
                optimizations: [{ type: String }],
                questionReviews: [
                    {
                        questionSlug: String,
                        title: String,
                        difficulty: String,
                        topic: String,
                        language: String,
                        submitted: Boolean,
                        testCasesPassed: Number,
                        totalTestCases: Number,
                        executionStatus: String,
                        executionTime: Number,
                        submittedCode: String,
                        timeComplexity: String,
                        spaceComplexity: String,
                        approachQuality: String,
                        feedback: String,
                    },
                ],
            },
            quizReport: {
                totalQuestions: { type: Number, default: 10 },
                correctAnswers: { type: Number, default: 0 },
                incorrectAnswers: { type: Number, default: 0 },
                unansweredQuestions: { type: Number, default: 0 },
                percentage: { type: Number, default: 0 },
                topicBreakdown: [
                    {
                        topic: String,
                        correct: Number,
                        total: Number,
                        percentage: Number,
                    },
                ],
                weakAreas: [{ type: String }],
                summary: { type: String, default: "" },
            },
            aiInsights: {
                overallTechnicalProficiency: { type: String, default: "" },
                problemSolvingAbility: { type: String, default: "" },
                programmingKnowledge: { type: String, default: "" },
                communicationSkills: { type: String, default: "" },
                strengths: [{ type: String }],
                weaknesses: [{ type: String }],
                areasRequiringImprovement: [{ type: String }],
                personalizedRecommendations: [{ type: String }],
            },
            improvementRoadmap: [roadmapItemSchema],
            generatedAt: { type: Date, default: null },
            generationError: { type: String, default: "" },
        },
        creditsDeducted: {
            type: Number,
            default: 0,
        },
        creditTransactionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CreditTransaction",
            default: null,
        },
        refunded: {
            type: Boolean,
            default: false,
        },
        failureReason: {
            type: String,
            default: "",
        },
        startedAt: {
            type: Date,
            default: Date.now,
        },
        completedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

unifiedInterviewSessionSchema.index(
    { userId: 1, idempotencyKey: 1 },
    { unique: true, sparse: true }
);
unifiedInterviewSessionSchema.index({ userId: 1, createdAt: -1 });

const UnifiedInterviewSession = mongoose.model(
    "UnifiedInterviewSession",
    unifiedInterviewSessionSchema
);

export default UnifiedInterviewSession;
