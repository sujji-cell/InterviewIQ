import {
    getQuestionBySlug,
    sanitizeQuestionForClient,
    selectThreeDistinctQuestions,
} from "../data/dsaQuestions.js";
import {
    ALLOWED_LANGUAGES,
    executeQuestionTestCases,
} from "../services/codeExecution.service.js";
import { evaluateDsaAssessment } from "../services/aiAssessment.service.js";
import { store } from "../services/dataStore.service.js";

function hydrateAssessmentForClient(assessment) {
    const plain = typeof assessment.toObject === "function" ? assessment.toObject() : assessment;
    const hydratedQuestions = (plain.questions || []).map((qState) => {
        const bankQuestion = getQuestionBySlug(qState.questionSlug);
        const clientQuestion = sanitizeQuestionForClient(bankQuestion);
        return {
            ...clientQuestion,
            questionSlug: qState.questionSlug,
            savedCode: qState.savedCode,
            lastLanguage: qState.lastLanguage,
            attempted: qState.attempted,
            submitted: qState.submitted,
            bestTestCasesPassed: qState.bestTestCasesPassed,
            totalTestCases: qState.totalTestCases || 4,
            lastExecutionStatus: qState.lastExecutionStatus,
            lastExecutionTime: qState.lastExecutionTime,
            lastMemoryUsage: qState.lastMemoryUsage,
            lastTestResults: qState.lastTestResults || [],
        };
    });

    return {
        _id: plain._id,
        targetRole: plain.targetRole,
        programmingLanguage: plain.programmingLanguage,
        startedAt: plain.startedAt,
        completedAt: plain.completedAt,
        durationSeconds: plain.durationSeconds,
        status: plain.status,
        totalScore: plain.totalScore,
        maxScore: plain.maxScore,
        totalTestCasesPassed: plain.totalTestCasesPassed,
        totalTestCasesCount: plain.totalTestCasesCount,
        aiEvaluation: plain.aiEvaluation,
        questions: hydratedQuestions,
        createdAt: plain.createdAt,
    };
}

export const startCodingAssessment = async (req, res) => {
    try {
        const rawLang = typeof req.body?.language === "string" ? req.body.language.trim().toLowerCase() : "javascript";
        const language = ALLOWED_LANGUAGES.includes(rawLang) ? rawLang : "javascript";
        const targetRole =
            typeof req.body?.targetRole === "string"
                ? req.body.targetRole.trim().slice(0, 80)
                : "";

        const selected = selectThreeDistinctQuestions();

        const questionStates = selected.map((q) => ({
            questionSlug: q.slug,
            title: q.title,
            difficulty: q.difficulty,
            topic: q.topic,
            savedCode: { ...q.starterCode },
            lastLanguage: language,
            attempted: false,
            submitted: false,
            bestTestCasesPassed: 0,
            totalTestCases: q.testCases.length,
            lastExecutionStatus: "Not Submitted",
            lastExecutionTime: 0,
            lastMemoryUsage: 0,
            lastSubmittedCode: "",
            lastTestResults: [],
        }));

        const assessment = await store.createCodingAssessment({
            userId: req.userId,
            targetRole,
            programmingLanguage: language,
            questions: questionStates,
            startedAt: new Date(),
            durationSeconds: 2700, // 45 minutes
            status: "in_progress",
            totalScore: 0,
            maxScore: 100,
            totalTestCasesPassed: 0,
            totalTestCasesCount: 12,
        });

        return res.status(201).json(hydrateAssessmentForClient(assessment));
    } catch (error) {
        console.error("[dsa] Failed to start coding assessment:", error);
        return res.status(500).json({ message: "Failed to start DSA coding assessment." });
    }
};

export const listMyCodingAssessments = async (req, res) => {
    try {
        const assessments = await store.listCodingAssessmentsForUser(req.userId);
        const summaries = assessments.map((a) => ({
            _id: a._id,
            targetRole: a.targetRole,
            programmingLanguage: a.programmingLanguage,
            status: a.status,
            totalScore: a.totalScore,
            totalTestCasesPassed: a.totalTestCasesPassed,
            totalTestCasesCount: a.totalTestCasesCount,
            topics: (a.questions || []).map((q) => q.topic),
            startedAt: a.startedAt,
            completedAt: a.completedAt,
            createdAt: a.createdAt,
        }));
        return res.status(200).json(summaries);
    } catch (error) {
        console.error("[dsa] Failed to list coding assessments:", error);
        return res.status(500).json({ message: "Failed to fetch coding assessments." });
    }
};

export const getCodingAssessmentById = async (req, res) => {
    try {
        const assessment = await store.findCodingAssessmentForUser(req.params.id, req.userId);
        if (!assessment) {
            return res.status(404).json({ message: "Coding assessment not found." });
        }
        return res.status(200).json(hydrateAssessmentForClient(assessment));
    } catch (error) {
        console.error("[dsa] Failed to fetch coding assessment:", error);
        return res.status(500).json({ message: "Failed to load coding assessment." });
    }
};

export const saveDraftCode = async (req, res) => {
    try {
        const { questionIndex, language, sourceCode } = req.body ?? {};
        if (
            typeof questionIndex !== "number" ||
            !Number.isInteger(questionIndex) ||
            questionIndex < 0 ||
            questionIndex > 2
        ) {
            return res.status(400).json({ message: "Invalid question index." });
        }
        if (!ALLOWED_LANGUAGES.includes(language)) {
            return res.status(400).json({ message: "Unsupported language." });
        }
        if (typeof sourceCode !== "string" || Buffer.byteLength(sourceCode, "utf8") > 50000) {
            return res.status(400).json({ message: "Invalid source code payload." });
        }

        const assessment = await store.findCodingAssessmentForUser(req.params.id, req.userId);
        if (!assessment) {
            return res.status(404).json({ message: "Coding assessment not found." });
        }
        if (assessment.status === "completed") {
            return res.status(400).json({ message: "Assessment is already completed." });
        }

        const qState = assessment.questions[questionIndex];
        if (!qState) {
            return res.status(404).json({ message: "Question not found in assessment." });
        }

        qState.savedCode[language] = sourceCode;
        qState.lastLanguage = language;
        qState.attempted = true;
        assessment.programmingLanguage = language;

        await store.saveCodingAssessment(assessment);
        return res.status(200).json({ saved: true, questionIndex, language });
    } catch (error) {
        console.error("[dsa] Failed to save draft:", error);
        return res.status(500).json({ message: "Failed to save code draft." });
    }
};

export const runCodeSample = async (req, res) => {
    try {
        const { questionIndex, language, sourceCode } = req.body ?? {};
        if (
            typeof questionIndex !== "number" ||
            !Number.isInteger(questionIndex) ||
            questionIndex < 0 ||
            questionIndex > 2
        ) {
            return res.status(400).json({ message: "Invalid question index." });
        }

        const assessment = await store.findCodingAssessmentForUser(req.params.id, req.userId);
        if (!assessment) {
            return res.status(404).json({ message: "Coding assessment not found." });
        }

        const qState = assessment.questions[questionIndex];
        const bankQuestion = getQuestionBySlug(qState?.questionSlug);
        if (!bankQuestion) {
            return res.status(404).json({ message: "Question definition not found." });
        }

        const execution = await executeQuestionTestCases({
            question: bankQuestion,
            sourceCode,
            language,
            mode: "run",
        });

        // Persist draft & mark attempted without finalizing submission
        qState.savedCode[language] = sourceCode;
        qState.lastLanguage = language;
        qState.attempted = true;
        await store.saveCodingAssessment(assessment);

        await store.createCodingSubmission({
            userId: req.userId,
            assessmentId: assessment._id,
            questionSlug: bankQuestion.slug,
            sourceCode,
            language,
            mode: "run",
            testCasesPassed: execution.testCasesPassed,
            totalTestCases: execution.totalTestCases,
            executionStatus: execution.executionStatus,
            executionTime: execution.executionTime,
            memoryUsage: execution.memoryUsage,
        });

        return res.status(200).json(execution);
    } catch (error) {
        console.error("[dsa] Run code failed:", error);
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || "Code execution failed." });
    }
};

export const submitQuestionCode = async (req, res) => {
    try {
        const { questionIndex, language, sourceCode } = req.body ?? {};
        if (
            typeof questionIndex !== "number" ||
            !Number.isInteger(questionIndex) ||
            questionIndex < 0 ||
            questionIndex > 2
        ) {
            return res.status(400).json({ message: "Invalid question index." });
        }

        const assessment = await store.findCodingAssessmentForUser(req.params.id, req.userId);
        if (!assessment) {
            return res.status(404).json({ message: "Coding assessment not found." });
        }
        if (assessment.status === "completed") {
            return res.status(400).json({ message: "Assessment has already been finalized." });
        }

        const qState = assessment.questions[questionIndex];
        const bankQuestion = getQuestionBySlug(qState?.questionSlug);
        if (!bankQuestion) {
            return res.status(404).json({ message: "Question definition not found." });
        }

        const execution = await executeQuestionTestCases({
            question: bankQuestion,
            sourceCode,
            language,
            mode: "submit",
        });

        // Update question state deterministically
        qState.savedCode[language] = sourceCode;
        qState.lastLanguage = language;
        qState.attempted = true;
        qState.submitted = true;
        qState.lastSubmittedCode = sourceCode;
        qState.lastExecutionStatus = execution.executionStatus;
        qState.lastExecutionTime = execution.executionTime;
        qState.lastMemoryUsage = execution.memoryUsage;
        qState.lastTestResults = execution.results.map((r) => ({
            testCaseNumber: r.testCaseNumber,
            passed: r.passed,
            status: r.status,
            executionTime: r.executionTime,
            memoryUsage: r.memoryUsage,
            isHidden: r.isHidden,
        }));

        if (execution.testCasesPassed >= (qState.bestTestCasesPassed || 0)) {
            qState.bestTestCasesPassed = execution.testCasesPassed;
        }

        // Recalculate running assessment score across all 12 test cases
        const totalPassed = assessment.questions.reduce(
            (sum, q) => sum + (q.bestTestCasesPassed || 0),
            0
        );
        const totalPossible = assessment.questions.reduce(
            (sum, q) => sum + (q.totalTestCases || 4),
            0
        );
        assessment.totalTestCasesPassed = totalPassed;
        assessment.totalTestCasesCount = totalPossible;
        assessment.totalScore = totalPossible > 0 ? Math.round((totalPassed / totalPossible) * 100) : 0;

        await store.saveCodingAssessment(assessment);

        await store.createCodingSubmission({
            userId: req.userId,
            assessmentId: assessment._id,
            questionSlug: bankQuestion.slug,
            sourceCode,
            language,
            mode: "submit",
            testCasesPassed: execution.testCasesPassed,
            totalTestCases: execution.totalTestCases,
            executionStatus: execution.executionStatus,
            executionTime: execution.executionTime,
            memoryUsage: execution.memoryUsage,
        });

        return res.status(200).json({
            execution,
            assessmentScore: assessment.totalScore,
            totalTestCasesPassed: assessment.totalTestCasesPassed,
            totalTestCasesCount: assessment.totalTestCasesCount,
            questionState: {
                questionIndex,
                submitted: qState.submitted,
                bestTestCasesPassed: qState.bestTestCasesPassed,
                lastExecutionStatus: qState.lastExecutionStatus,
            },
        });
    } catch (error) {
        console.error("[dsa] Submit code failed:", error);
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || "Code submission failed." });
    }
};

export const completeCodingAssessment = async (req, res) => {
    try {
        const assessment = await store.findCodingAssessmentForUser(req.params.id, req.userId);
        if (!assessment) {
            return res.status(404).json({ message: "Coding assessment not found." });
        }

        const totalPassed = assessment.questions.reduce(
            (sum, q) => sum + (q.bestTestCasesPassed || 0),
            0
        );
        const totalPossible = assessment.questions.reduce(
            (sum, q) => sum + (q.totalTestCases || 4),
            0
        );

        assessment.totalTestCasesPassed = totalPassed;
        assessment.totalTestCasesCount = totalPossible;
        assessment.totalScore = totalPossible > 0 ? Math.round((totalPassed / totalPossible) * 100) : 0;
        assessment.status = "completed";
        assessment.completedAt = new Date();

        const aiEvaluation = await evaluateDsaAssessment(assessment);
        assessment.aiEvaluation = aiEvaluation;

        await store.saveCodingAssessment(assessment);

        await store.saveAiInsights({
            userId: req.userId,
            assessmentId: String(assessment._id),
            module: "dsa",
            feedback: aiEvaluation.summary,
            strengths: aiEvaluation.strengths,
            weaknesses: aiEvaluation.mistakes,
            recommendations: aiEvaluation.optimizations,
        });

        return res.status(200).json(hydrateAssessmentForClient(assessment));
    } catch (error) {
        console.error("[dsa] Complete coding assessment failed:", error);
        return res.status(500).json({ message: "Failed to finalize coding assessment." });
    }
};
