import { askAi, isAiConfigured, safeParseAiJson } from "./openrouter.service.js";

const KNOWN_LANGUAGES = [
    "JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "Go", "Rust",
    "SQL", "PHP", "Ruby", "Kotlin", "Swift", "Scala", "HTML", "CSS",
];
const KNOWN_FRAMEWORKS = [
    "React", "Next.js", "Node.js", "Express", "Express.js", "Angular", "Vue",
    "Spring Boot", "Django", "Flask", "FastAPI", "Tailwind CSS", "Redux",
    "GraphQL", "NestJS", "TensorFlow", "PyTorch", "Pandas", "Scikit-learn",
];
const KNOWN_TOOLS = [
    "MongoDB", "PostgreSQL", "MySQL", "Redis", "Docker", "Kubernetes", "AWS",
    "GCP", "Azure", "Git", "GitHub", "CI/CD", "Linux", "Nginx", "Kafka",
    "Jest", "Vite", "Webpack", "Figma", "Postman", "Prisma", "Mongoose",
];

function extractMatches(text, dictionary) {
    const lower = text.toLowerCase();
    return dictionary.filter((item) => {
        const escaped = item.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(lower);
    });
}

function buildDeterministicResumeAnalysis(resumeText, targetRole, experienceLevel) {
    const languages = extractMatches(resumeText, KNOWN_LANGUAGES);
    const frameworks = extractMatches(resumeText, KNOWN_FRAMEWORKS);
    const tools = extractMatches(resumeText, KNOWN_TOOLS);

    const lines = resumeText
        .split(/(?:\r?\n|•|\|)+/)
        .map((l) => l.trim())
        .filter((l) => l.length >= 12 && l.length <= 180);

    const projectLines = lines
        .filter((l) => /project|built|developed|engineered|platform|application|system|api/i.test(l))
        .slice(0, 4);

    const experienceLines = lines
        .filter((l) => /intern|engineer|developer|analyst|experience|worked|led|managed|20\d{2}/i.test(l))
        .slice(0, 4);

    const educationLines = lines
        .filter((l) => /b\.?tech|b\.?sc|bachelor|master|m\.?sc|university|college|institute|computer science|engineering/i.test(l))
        .slice(0, 2);

    const technicalSkills = [...new Set([...languages, ...frameworks, ...tools])].slice(0, 14);
    const keyConcepts = [
        ...(frameworks.length ? ["Component & Service Architecture"] : []),
        ...(tools.some((t) => /mongo|sql|redis/i.test(t)) ? ["Database Design & Query Optimization"] : []),
        ...(resumeText.match(/rest|api|auth|jwt|oauth/i) ? ["REST APIs & Authentication"] : []),
        "Data Structures & Algorithms",
        "System Debugging & Performance",
    ].slice(0, 6);

    return {
        summary: `Resume analyzed for ${targetRole} (${experienceLevel}). Extracted ${technicalSkills.length} technical skills and ${projectLines.length} project highlights to tailor your verbal interview.`,
        detectedRole: targetRole,
        detectedExperience: experienceLevel,
        technicalSkills: technicalSkills.length ? technicalSkills : [targetRole, "Problem Solving", "Software Engineering"],
        programmingLanguages: languages.length ? languages : ["JavaScript", "Python"],
        frameworks,
        tools,
        projects: projectLines.length
            ? projectLines
            : [`Core ${targetRole} portfolio and production project work referenced in resume`],
        workExperience: experienceLines.length
            ? experienceLines
            : [`${experienceLevel} engineering background aligned with ${targetRole}`],
        education: educationLines.length ? educationLines : ["Technical / Computer Science background"],
        keyConcepts,
    };
}

/**
 * Extracts structured technical profile from uploaded resume text via OpenRouter AI
 * with a clean deterministic fallback grounded in the actual extracted PDF text.
 */
export async function analyzeResumeWithAi({ resumeText, targetRole, experienceLevel }) {
    const fallback = buildDeterministicResumeAnalysis(resumeText, targetRole, experienceLevel);

    if (!isAiConfigured()) {
        return fallback;
    }

    try {
        const messages = [
            {
                role: "system",
                content: `You are an expert technical recruiter and staff engineer analyzing a candidate's resume for a "${targetRole}" interview (${experienceLevel}).
Extract structured facts ONLY from the provided resume text. Do not invent projects or companies.
Return strictly valid JSON:
{
  "summary": "2 concise sentences summarizing the candidate's technical background",
  "detectedRole": "role string",
  "detectedExperience": "experience string",
  "technicalSkills": ["skill1", "skill2"],
  "programmingLanguages": ["lang1", "lang2"],
  "frameworks": ["fw1", "fw2"],
  "tools": ["tool1", "tool2"],
  "projects": ["Concise project description 1", "Concise project description 2"],
  "workExperience": ["Concise role/experience line 1"],
  "education": ["Degree / institution"],
  "keyConcepts": ["concept1", "concept2", "concept3"]
}`,
            },
            {
                role: "user",
                content: resumeText.slice(0, 12000),
            },
        ];

        const raw = await askAi(messages);
        const parsed = safeParseAiJson(raw);
        if (!parsed || typeof parsed !== "object") {
            return fallback;
        }

        const safeList = (arr, fb, max = 12) =>
            Array.isArray(arr) && arr.length > 0
                ? arr.map((x) => String(x || "").trim()).filter(Boolean).slice(0, max)
                : fb;

        return {
            summary: typeof parsed.summary === "string" && parsed.summary.trim() ? parsed.summary.trim() : fallback.summary,
            detectedRole: typeof parsed.detectedRole === "string" && parsed.detectedRole.trim() ? parsed.detectedRole.trim() : targetRole,
            detectedExperience: typeof parsed.detectedExperience === "string" && parsed.detectedExperience.trim() ? parsed.detectedExperience.trim() : experienceLevel,
            technicalSkills: safeList(parsed.technicalSkills, fallback.technicalSkills, 15),
            programmingLanguages: safeList(parsed.programmingLanguages, fallback.programmingLanguages, 10),
            frameworks: safeList(parsed.frameworks, fallback.frameworks, 10),
            tools: safeList(parsed.tools, fallback.tools, 10),
            projects: safeList(parsed.projects, fallback.projects, 6),
            workExperience: safeList(parsed.workExperience, fallback.workExperience, 6),
            education: safeList(parsed.education, fallback.education, 4),
            keyConcepts: safeList(parsed.keyConcepts, fallback.keyConcepts, 8),
        };
    } catch (error) {
        console.warn("[unifiedAi] Resume analysis AI fallback used:", error.message);
        return fallback;
    }
}

/**
 * Generates 5 progressive verbal interview questions (easy -> hard) grounded in the candidate's resume.
 */
export async function generateVerbalInterviewQuestions({
    targetRole,
    experienceLevel,
    resumeAnalysis,
    resumeText,
}) {
    const topSkill = resumeAnalysis.technicalSkills?.[0] || targetRole;
    const secondSkill = resumeAnalysis.frameworks?.[0] || resumeAnalysis.programmingLanguages?.[0] || "backend architecture";
    const firstProject = resumeAnalysis.projects?.[0] || `your primary ${targetRole} project`;

    const fallbackQuestions = [
        `Can you walk me through your background as a ${targetRole} and how you use ${topSkill} in practice?`,
        `Looking at your work involving ${secondSkill}, what core design patterns help you keep code maintainable?`,
        `In your project (${firstProject.slice(0, 70)}), what was the toughest technical challenge you solved and why?`,
        `How do you diagnose performance bottlenecks, API latency, or state bugs when scaling a ${targetRole} application?`,
        `If traffic to your flagship system grew tenfold overnight, what architectural trade-offs would you redesign first?`,
    ];

    const wrapQuestions = (list) => {
        const difficulties = ["easy", "easy", "medium", "medium", "hard"];
        const timeLimits = [60, 60, 90, 90, 120];
        return list.slice(0, 5).map((q, idx) => ({
            question: q,
            difficulty: difficulties[idx],
            timeLimit: timeLimits[idx],
            answer: "",
            feedback: "",
            score: 0,
            confidence: 0,
            communication: 0,
            correctness: 0,
            timeTaken: 0,
            evaluated: false,
            answeredAt: null,
        }));
    };

    if (!isAiConfigured()) {
        return wrapQuestions(fallbackQuestions);
    }

    try {
        const messages = [
            {
                role: "system",
                content: `You are a real human technical interviewer conducting a structured verbal interview.
Generate exactly 5 conversational, practical interview questions tailored to the candidate's target role, experience level, skills, and resume projects.
Strict Rules:
- Return strictly valid JSON: { "questions": ["q1", "q2", "q3", "q4", "q5"] }
- Each question must be a single complete sentence between 15 and 28 words.
- Difficulty progression: Q1 easy, Q2 easy, Q3 medium, Q4 medium, Q5 hard.
- Ground at least 2 questions directly in the candidate's resume projects or technologies.`,
            },
            {
                role: "user",
                content: JSON.stringify({
                    targetRole,
                    experienceLevel,
                    skills: resumeAnalysis.technicalSkills,
                    frameworks: resumeAnalysis.frameworks,
                    projects: resumeAnalysis.projects,
                    workExperience: resumeAnalysis.workExperience,
                    resumeExcerpt: resumeText.slice(0, 2500),
                }),
            },
        ];

        const raw = await askAi(messages);
        const parsed = safeParseAiJson(raw);
        if (Array.isArray(parsed?.questions) && parsed.questions.length >= 5) {
            const clean = parsed.questions
                .map((q) => String(q || "").trim())
                .filter((q) => q.length > 10)
                .slice(0, 5);
            if (clean.length === 5) {
                return wrapQuestions(clean);
            }
        }
    } catch (error) {
        console.warn("[unifiedAi] Verbal question generation fallback used:", error.message);
    }

    return wrapQuestions(fallbackQuestions);
}

/**
 * Evaluates a candidate's verbal interview response (0–10 rubric on confidence, communication, correctness).
 */
export async function evaluateVerbalAnswerWithAi({
    question,
    answer,
    timeTaken,
    timeLimit,
    targetRole,
}) {
    const trimmed = typeof answer === "string" ? answer.trim() : "";

    if (!trimmed) {
        return {
            confidence: 0,
            communication: 0,
            correctness: 0,
            score: 0,
            feedback: "No response was submitted for this question.",
        };
    }

    if (typeof timeTaken === "number" && timeLimit > 0 && timeTaken > timeLimit + 5) {
        return {
            confidence: 0,
            communication: 0,
            correctness: 0,
            score: 0,
            feedback: "Time limit exceeded before answer submission.",
        };
    }

    // Heuristic grounded fallback if AI is unavailable
    const wordCount = trimmed.split(/\s+/).length;
    const heuristicFallback = () => {
        const base = wordCount >= 45 ? 7 : wordCount >= 20 ? 6 : wordCount >= 8 ? 4 : 2;
        return {
            confidence: base,
            communication: Math.min(10, base + (wordCount >= 25 ? 1 : 0)),
            correctness: base,
            score: base,
            feedback:
                wordCount >= 25
                    ? "Clear structured response; reinforce with concrete metrics and architectural trade-offs."
                    : "Brief answer; elaborate further with specific implementation details and real project outcomes.",
        };
    };

    if (!isAiConfigured()) {
        return heuristicFallback();
    }

    try {
        const messages = [
            {
                role: "system",
                content: `You are a senior technical interviewer evaluating a candidate's spoken/written answer for a "${targetRole}" role.
Score fairly and realistically from 0 to 10 on:
- confidence (clarity, structure, decisiveness)
- communication (conciseness, readability, logical flow)
- correctness (technical accuracy, depth, relevance)
Calculate finalScore as the rounded average of confidence, communication, and correctness.
Return strictly valid JSON:
{
  "confidence": 0-10,
  "communication": 0-10,
  "correctness": 0-10,
  "finalScore": 0-10,
  "feedback": "12 to 22 words of honest, constructive interviewer feedback"
}`,
            },
            {
                role: "user",
                content: `Question: ${question}\nCandidate Answer: ${trimmed.slice(0, 3000)}`,
            },
        ];

        const raw = await askAi(messages);
        const parsed = safeParseAiJson(raw);
        if (!parsed || typeof parsed !== "object") {
            return heuristicFallback();
        }

        const clamp10 = (v, fb) => {
            const n = Number(v);
            if (!Number.isFinite(n)) return fb;
            return Math.max(0, Math.min(10, Math.round(n)));
        };

        const confidence = clamp10(parsed.confidence, 5);
        const communication = clamp10(parsed.communication, 5);
        const correctness = clamp10(parsed.correctness, 5);
        const computedAvg = Math.round((confidence + communication + correctness) / 3);
        const score = clamp10(parsed.finalScore, computedAvg);
        const feedback =
            typeof parsed.feedback === "string" && parsed.feedback.trim()
                ? parsed.feedback.trim()
                : "Solid effort; add deeper technical specifics and trade-off analysis.";

        return { confidence, communication, correctness, score, feedback };
    } catch (error) {
        console.warn("[unifiedAi] Verbal answer AI evaluation fallback used:", error.message);
        return heuristicFallback();
    }
}

/**
 * Exact unified weighting:
 * - Verbal Interview: 30%
 * - DSA Coding: 40%
 * - Technical Quiz: 30%
 * Incomplete stages contribute 0 transparently (never silently treated as perfect).
 */
export function computeUnifiedReadiness({
    verbalScore,
    dsaScore,
    quizScore,
    verbalCompleted,
    dsaCompleted,
    quizCompleted,
}) {
    const v = verbalCompleted ? Math.max(0, Math.min(100, Number(verbalScore) || 0)) : 0;
    const d = dsaCompleted ? Math.max(0, Math.min(100, Number(dsaScore) || 0)) : 0;
    const q = quizCompleted ? Math.max(0, Math.min(100, Number(quizScore) || 0)) : 0;

    const weightedRaw = v * 0.3 + d * 0.4 + q * 0.3;
    const overallScore = Math.round(weightedRaw);

    const incompleteStages = [];
    if (!verbalCompleted) incompleteStages.push("Verbal Interview");
    if (!dsaCompleted) incompleteStages.push("DSA Coding Challenge");
    if (!quizCompleted) incompleteStages.push("Technical Quiz");

    let readinessLevel = "Beginner";
    let readinessReason = "";

    if (overallScore < 45) {
        readinessLevel = "Beginner";
        readinessReason = `Overall weighted score is ${overallScore}/100 (Verbal ${v}% × 30% + DSA ${d}% × 40% + Quiz ${q}% × 30%). Foundational practice across algorithms, core stack concepts, and structured technical explanations is recommended.`;
    } else if (overallScore < 65) {
        readinessLevel = "Developing";
        readinessReason = `Overall weighted score is ${overallScore}/100 (45–64 band). Solid emerging baseline across stages (Verbal ${v}%, DSA ${d}%, Quiz ${q}%), with measurable gaps in edge-case accuracy or stack depth.`;
    } else if (overallScore < 80) {
        readinessLevel = "Intermediate";
        readinessReason = `Overall weighted score is ${overallScore}/100 (65–79 band). Competitive technical foundation (Verbal ${v}%, DSA ${d}%, Quiz ${q}%) with targeted polish needed to consistently clear rigorous engineering loops.`;
    } else if (incompleteStages.length > 0) {
        readinessLevel = "Intermediate";
        readinessReason = `Weighted score is ${overallScore}/100, capped at Intermediate because the following stages were incomplete: ${incompleteStages.join(", ")}.`;
    } else {
        readinessLevel = "Interview Ready";
        readinessReason = `Overall weighted score is ${overallScore}/100 (>= 80 threshold across all 3 completed stages: Verbal ${v}%, DSA ${d}%, Quiz ${q}%). Demonstrates strong readiness across communication, coding execution, and domain mastery.`;
    }

    if (incompleteStages.length > 0 && overallScore < 80) {
        readinessReason += ` Incomplete stages recorded as 0%: ${incompleteStages.join(", ")}.`;
    }

    return {
        overallScore,
        verbalScore: v,
        dsaScore: d,
        quizScore: q,
        weights: { verbal: 0.3, dsa: 0.4, quiz: 0.3 },
        readinessLevel,
        readinessReason,
        incompleteStages,
    };
}

/**
 * Generates ONE consolidated comprehensive report combining Verbal, DSA, and Quiz results.
 * Grounded strictly in real backend scores and OnlineCompiler.io execution outputs.
 */
export async function generateConsolidatedUnifiedReport({
    session,
    dsaAssessment,
    quiz,
}) {
    const verbal = session.verbalInterview || {};
    const verbalCompleted = Boolean(verbal.completed);
    const dsaCompleted = Boolean(session.dsaCompleted && dsaAssessment);
    const quizCompleted = Boolean(session.quizCompleted && quiz);

    const verbalScore = verbalCompleted ? Math.round(Number(verbal.score) || 0) : 0;
    const dsaScore = dsaCompleted ? Math.round(Number(dsaAssessment.totalScore) || 0) : 0;
    const quizScore = quizCompleted ? Math.round(Number(quiz.percentage) || 0) : 0;

    const readiness = computeUnifiedReadiness({
        verbalScore,
        dsaScore,
        quizScore,
        verbalCompleted,
        dsaCompleted,
        quizCompleted,
    });

    const verbalQuestions = verbal.questions || [];
    const strongVerbal = verbalQuestions.filter((q) => (q.score || 0) >= 7);
    const weakVerbal = verbalQuestions.filter((q) => (q.score || 0) < 7);

    const verbalStrengths =
        verbal.strengths?.length > 0
            ? verbal.strengths
            : strongVerbal.length > 0
            ? [`Delivered strong responses on ${strongVerbal.length} of ${verbalQuestions.length} verbal prompts.`]
            : ["Completed structured verbal questioning across role and resume topics."];

    const verbalWeaknesses =
        verbal.weaknesses?.length > 0
            ? verbal.weaknesses
            : weakVerbal.length > 0
            ? [`${weakVerbal.length} verbal response(s) scored below 7/10; reinforce answers with clearer architecture trade-offs and concrete outcomes.`]
            : ["Maintain concise pacing and quantify impact on complex system design prompts."];

    const explanationQuality =
        verbal.communication >= 8
            ? "Clear, structured, and well-paced technical communication."
            : verbal.communication >= 5
            ? "Understandable explanations with room for sharper structure and concrete examples."
            : "Explanations need stronger structure, technical precision, and fuller detail.";

    // Map DSA question reviews strictly anchored to actual OnlineCompiler.io results
    const dsaQuestions = dsaAssessment?.questions || [];
    const aiReviewsBySlug = new Map(
        (dsaAssessment?.aiEvaluation?.questionReviews || []).map((r) => [r.questionSlug, r])
    );

    const dsaQuestionReviews = dsaQuestions.map((q) => {
        const rev = aiReviewsBySlug.get(q.questionSlug);
        const passed = q.bestTestCasesPassed || 0;
        const total = q.totalTestCases || 4;
        return {
            questionSlug: q.questionSlug,
            title: q.title,
            difficulty: q.difficulty,
            topic: q.topic,
            language: q.lastLanguage || dsaAssessment?.programmingLanguage || session.programmingLanguage,
            submitted: Boolean(q.submitted),
            testCasesPassed: passed,
            totalTestCases: total,
            executionStatus: q.submitted ? q.lastExecutionStatus || "Submitted" : "Incomplete (Not Submitted)",
            executionTime: q.lastExecutionTime || 0,
            submittedCode: q.lastSubmittedCode || q.savedCode?.[q.lastLanguage] || "",
            timeComplexity: rev?.timeComplexity || (q.submitted ? "Review dominant loop/recursion complexity" : "Not submitted"),
            spaceComplexity: rev?.spaceComplexity || (q.submitted ? "Review auxiliary memory complexity" : "Not submitted"),
            approachQuality:
                passed === total
                    ? `Verified Correct (${passed}/${total} tests)`
                    : q.submitted
                    ? `Partial / Needs Fix (${passed}/${total} tests)`
                    : "Incomplete (0/4 tests)",
            feedback:
                rev?.feedback ||
                (q.submitted
                    ? `Passed ${passed}/${total} test cases (${q.lastExecutionStatus}).`
                    : "Question was left unsubmitted and recorded as incomplete (0/4 test cases)."),
        };
    });

    const weakQuizTopics = (quiz?.topicBreakdown || [])
        .filter((t) => t.percentage < 75)
        .map((t) => `${t.topic} (${t.correct}/${t.total})`);

    const weakDsaTopics = dsaQuestions
        .filter((q) => (q.bestTestCasesPassed || 0) < (q.totalTestCases || 4))
        .map((q) => q.topic);

    // Deterministic roadmap ordered from lowest-scoring area upward
    const rankedRoadmap = [
        {
            score: dsaScore,
            area: "DSA & Problem Solving",
            title:
                weakDsaTopics.length > 0
                    ? `Practice ${weakDsaTopics.slice(0, 2).join(" and ")} problems`
                    : "Optimize DSA time and space complexity",
            action:
                weakDsaTopics.length > 0
                    ? `Scored ${dsaScore}/100 (${dsaAssessment?.totalTestCasesPassed || 0}/${dsaAssessment?.totalTestCasesCount || 12} tests passed). Drill ${weakDsaTopics.join(", ")} with explicit edge-case testing.`
                    : `Strong DSA execution (${dsaScore}/100). Focus on harder dynamic programming, tree, and graph optimization drills.`,
            recommendedTopics: weakDsaTopics.length > 0 ? weakDsaTopics : ["Dynamic Programming", "Graphs & Trees"],
        },
        {
            score: quizScore,
            area: `${session.targetRole} Stack Fundamentals`,
            title:
                weakQuizTopics.length > 0
                    ? `Strengthen ${weakQuizTopics[0].split(" (")[0]} fundamentals`
                    : `Deepen ${session.targetRole} system trade-offs`,
            action:
                weakQuizTopics.length > 0
                    ? `Scored ${quizScore}/100 (${quiz?.correctAnswers || 0}/${quiz?.totalQuestions || 10}). Review weak topics: ${weakQuizTopics.join(", ")}.`
                    : `Strong conceptual accuracy (${quizScore}/100). Advance to production reliability, caching, and architecture patterns.`,
            recommendedTopics:
                weakQuizTopics.length > 0
                    ? weakQuizTopics.map((w) => w.split(" (")[0])
                    : [session.targetRole, "System Architecture"],
        },
        {
            score: verbalScore,
            area: "Project Architecture & Verbal Communication",
            title: "Sharpen resume project explanations and trade-off reasoning",
            action: `Scored ${verbalScore}/100 in the verbal interview (Confidence ${verbal.confidence || 0}/10, Communication ${verbal.communication || 0}/10, Correctness ${verbal.correctness || 0}/10). Practice articulating architecture choices using measurable results.`,
            recommendedTopics: ["Project Architecture", "Technical Trade-offs", "Structured Delivery"],
        },
    ]
        .sort((a, b) => a.score - b.score)
        .map((item, idx) => ({
            priority: idx + 1,
            area: item.area,
            title: `Priority ${idx + 1}: ${item.title}`,
            action: item.action,
            recommendedTopics: item.recommendedTopics.slice(0, 4),
        }));

    const deterministicAiInsights = {
        overallTechnicalProficiency: `Achieved an overall weighted score of ${readiness.overallScore}/100 for ${session.targetRole} (${readiness.readinessLevel}), combining Verbal (${verbalScore}%), DSA (${dsaScore}%), and Technical Quiz (${quizScore}%).`,
        problemSolvingAbility: `Passed ${dsaAssessment?.totalTestCasesPassed || 0} of ${dsaAssessment?.totalTestCasesCount || 12} automated test cases (${dsaScore}%) using ${dsaAssessment?.programmingLanguage || session.programmingLanguage}.`,
        programmingKnowledge: `Answered ${quiz?.correctAnswers || 0} of ${quiz?.totalQuestions || 10} role-specific technical questions correctly (${quizScore}%)${quiz?.unansweredQuestions ? ` with ${quiz.unansweredQuestions} unanswered` : ""}.`,
        communicationSkills: `Verbal interview scored ${verbalScore}/100 (Confidence ${verbal.confidence || 0}/10, Communication ${verbal.communication || 0}/10, Technical Accuracy ${verbal.correctness || 0}/10).`,
        strengths: [
            ...(verbalScore >= 70 ? [`Clear verbal articulation around resume projects (${verbalScore}/100).`] : []),
            ...(dsaScore >= 70 ? [`Verified coding correctness across ${dsaAssessment?.totalTestCasesPassed || 0}/${dsaAssessment?.totalTestCasesCount || 12} test cases (${dsaScore}/100).`] : []),
            ...(quizScore >= 70 ? [`Strong conceptual command of ${session.targetRole} fundamentals (${quizScore}/100).`] : []),
            ...(dsaAssessment?.aiEvaluation?.strengths?.slice(0, 1) || []),
        ].filter(Boolean),
        weaknesses: [
            ...(dsaScore < 70 ? [`DSA test case pass rate (${dsaScore}/100) indicates edge-case or algorithmic gaps in ${weakDsaTopics.join(", ") || "coding problems"}.`] : []),
            ...(quizScore < 70 ? [`Technical quiz gaps detected in ${weakQuizTopics.join(", ") || "core role concepts"} (${quizScore}/100).`] : []),
            ...(verbalScore < 70 ? [`Verbal interview responses (${verbalScore}/100) need deeper technical specificity and structured trade-offs.`] : []),
        ].filter(Boolean),
        areasRequiringImprovement: [
            ...(weakDsaTopics.length ? [`DSA Patterns: ${weakDsaTopics.join(", ")}`] : []),
            ...(weakQuizTopics.length ? [`Role Concepts: ${weakQuizTopics.join(", ")}`] : []),
            ...(verbalScore < 75 ? ["Structured Project & Architecture Storytelling"] : []),
        ],
        personalizedRecommendations: rankedRoadmap.map((r) => `${r.title} — ${r.action}`),
    };

    if (deterministicAiInsights.strengths.length === 0) {
        deterministicAiInsights.strengths.push("Completed the full end-to-end 3-stage technical interview pipeline.");
    }
    if (deterministicAiInsights.weaknesses.length === 0) {
        deterministicAiInsights.weaknesses.push("Continue practicing harder edge cases and system design depth to sustain interview readiness.");
    }
    if (deterministicAiInsights.areasRequiringImprovement.length === 0) {
        deterministicAiInsights.areasRequiringImprovement.push("Advanced System Design & Edge-Case Optimization");
    }

    let aiInsights = deterministicAiInsights;
    let improvementRoadmap = rankedRoadmap;

    if (isAiConfigured()) {
        try {
            const messages = [
                {
                    role: "system",
                    content: `You are a Principal Engineering Hiring Committee Lead writing ONE consolidated technical interview evaluation report.
You MUST anchor every conclusion strictly to the real objective results provided (verbal scores, real sandboxed DSA test pass counts, and deterministic quiz topic scores). Never invent passed tests or inflate incomplete stages.
Return strictly valid JSON:
{
  "aiInsights": {
    "overallTechnicalProficiency": "2 concise sentences",
    "problemSolvingAbility": "2 concise sentences grounded in actual DSA test pass counts",
    "programmingKnowledge": "2 concise sentences grounded in actual quiz topic breakdown",
    "communicationSkills": "2 concise sentences grounded in verbal interview metrics",
    "strengths": ["3 specific strengths"],
    "weaknesses": ["3 specific weaknesses"],
    "areasRequiringImprovement": ["3 targeted areas"],
    "personalizedRecommendations": ["3 actionable recommendations"]
  },
  "improvementRoadmap": [
    {
      "priority": 1,
      "area": "Short area name",
      "title": "Priority 1: Specific focus",
      "action": "Concrete 1-2 sentence study plan grounded in observed gaps",
      "recommendedTopics": ["Topic 1", "Topic 2", "Topic 3"]
    }
  ]
}`,
                },
                {
                    role: "user",
                    content: JSON.stringify({
                        targetRole: session.targetRole,
                        experienceLevel: session.experienceLevel,
                        readiness,
                        verbalInterview: {
                            score: verbalScore,
                            confidence: verbal.confidence,
                            communication: verbal.communication,
                            correctness: verbal.correctness,
                            questions: verbalQuestions.map((q) => ({
                                question: q.question,
                                score: q.score,
                                feedback: q.feedback,
                            })),
                        },
                        dsaCoding: {
                            score: dsaScore,
                            language: dsaAssessment?.programmingLanguage || session.programmingLanguage,
                            testCasesPassed: dsaAssessment?.totalTestCasesPassed || 0,
                            totalTestCases: dsaAssessment?.totalTestCasesCount || 12,
                            questions: dsaQuestionReviews.map((r) => ({
                                title: r.title,
                                difficulty: r.difficulty,
                                topic: r.topic,
                                submitted: r.submitted,
                                passed: r.testCasesPassed,
                                total: r.totalTestCases,
                                status: r.executionStatus,
                            })),
                        },
                        technicalQuiz: {
                            score: quizScore,
                            correctAnswers: quiz?.correctAnswers || 0,
                            incorrectAnswers: quiz?.incorrectAnswers || 0,
                            unansweredQuestions: quiz?.unansweredQuestions || 0,
                            topicBreakdown: quiz?.topicBreakdown || [],
                        },
                    }),
                },
            ];

            const raw = await askAi(messages);
            const parsed = safeParseAiJson(raw);

            if (parsed?.aiInsights && typeof parsed.aiInsights === "object") {
                const ai = parsed.aiInsights;
                aiInsights = {
                    overallTechnicalProficiency:
                        typeof ai.overallTechnicalProficiency === "string" && ai.overallTechnicalProficiency.trim()
                            ? ai.overallTechnicalProficiency.trim()
                            : deterministicAiInsights.overallTechnicalProficiency,
                    problemSolvingAbility:
                        typeof ai.problemSolvingAbility === "string" && ai.problemSolvingAbility.trim()
                            ? ai.problemSolvingAbility.trim()
                            : deterministicAiInsights.problemSolvingAbility,
                    programmingKnowledge:
                        typeof ai.programmingKnowledge === "string" && ai.programmingKnowledge.trim()
                            ? ai.programmingKnowledge.trim()
                            : deterministicAiInsights.programmingKnowledge,
                    communicationSkills:
                        typeof ai.communicationSkills === "string" && ai.communicationSkills.trim()
                            ? ai.communicationSkills.trim()
                            : deterministicAiInsights.communicationSkills,
                    strengths: Array.isArray(ai.strengths) && ai.strengths.length ? ai.strengths.slice(0, 5) : deterministicAiInsights.strengths,
                    weaknesses: Array.isArray(ai.weaknesses) && ai.weaknesses.length ? ai.weaknesses.slice(0, 5) : deterministicAiInsights.weaknesses,
                    areasRequiringImprovement:
                        Array.isArray(ai.areasRequiringImprovement) && ai.areasRequiringImprovement.length
                            ? ai.areasRequiringImprovement.slice(0, 5)
                            : deterministicAiInsights.areasRequiringImprovement,
                    personalizedRecommendations:
                        Array.isArray(ai.personalizedRecommendations) && ai.personalizedRecommendations.length
                            ? ai.personalizedRecommendations.slice(0, 5)
                            : deterministicAiInsights.personalizedRecommendations,
                };
            }

            if (Array.isArray(parsed?.improvementRoadmap) && parsed.improvementRoadmap.length > 0) {
                const aiRoadmap = parsed.improvementRoadmap.slice(0, 4).map((item, idx) => ({
                    priority: idx + 1,
                    area: String(item.area || `Focus Area ${idx + 1}`),
                    title: String(item.title || `Priority ${idx + 1}: ${item.area || "Targeted Practice"}`),
                    action: String(item.action || ""),
                    recommendedTopics: Array.isArray(item.recommendedTopics)
                        ? item.recommendedTopics.slice(0, 5).map(String)
                        : [],
                }));
                while (aiRoadmap.length < 3 && rankedRoadmap[aiRoadmap.length]) {
                    const fallbackItem = rankedRoadmap[aiRoadmap.length];
                    aiRoadmap.push({
                        ...fallbackItem,
                        priority: aiRoadmap.length + 1,
                    });
                }
                improvementRoadmap = aiRoadmap;
            }
        } catch (error) {
            console.warn("[unifiedAi] Consolidated report AI fallback used:", error.message);
        }
    }

    return {
        overallScore: readiness.overallScore,
        verbalScore: readiness.verbalScore,
        dsaScore: readiness.dsaScore,
        quizScore: readiness.quizScore,
        weights: readiness.weights,
        readinessLevel: readiness.readinessLevel,
        readinessReason: readiness.readinessReason,
        incompleteStages: readiness.incompleteStages,
        verbalReport: {
            score: verbalScore,
            confidence: Number(verbal.confidence || 0),
            communication: Number(verbal.communication || 0),
            correctness: Number(verbal.correctness || 0),
            explanationQuality,
            strengths: verbalStrengths,
            weaknesses: verbalWeaknesses,
        },
        dsaReport: {
            score: dsaScore,
            language: dsaAssessment?.programmingLanguage || session.programmingLanguage,
            testCasesPassed: dsaAssessment?.totalTestCasesPassed || 0,
            totalTestCases: dsaAssessment?.totalTestCasesCount || 12,
            summary:
                dsaAssessment?.aiEvaluation?.summary ||
                `Passed ${dsaAssessment?.totalTestCasesPassed || 0}/${dsaAssessment?.totalTestCasesCount || 12} test cases (${dsaScore}%).`,
            strengths: dsaAssessment?.aiEvaluation?.strengths || [],
            mistakes: dsaAssessment?.aiEvaluation?.mistakes || [],
            optimizations: dsaAssessment?.aiEvaluation?.optimizations || [],
            questionReviews: dsaQuestionReviews,
        },
        quizReport: {
            totalQuestions: quiz?.totalQuestions || 10,
            correctAnswers: quiz?.correctAnswers || 0,
            incorrectAnswers: quiz?.incorrectAnswers || 0,
            unansweredQuestions: quiz?.unansweredQuestions || 0,
            percentage: quizScore,
            topicBreakdown: quiz?.topicBreakdown || [],
            weakAreas: weakQuizTopics,
            summary:
                quiz?.aiEvaluation?.summary ||
                `Scored ${quiz?.correctAnswers || 0}/${quiz?.totalQuestions || 10} (${quizScore}%) on ${session.targetRole}.`,
        },
        aiInsights,
        improvementRoadmap,
        generatedAt: new Date(),
        generationError: "",
    };
}
