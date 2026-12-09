import { askAi, isAiConfigured, safeParseAiJson } from "./openrouter.service.js";

/**
 * Deterministic readiness level based on transparent scoring criteria.
 */
export function computeReadinessLevel({
    resumeScore,
    dsaScore,
    quizScore,
    hasResume,
    hasDsa,
    hasQuiz,
}) {
    const completedModules = [];
    if (hasResume) completedModules.push({ name: "Resume Interview", score: resumeScore, weight: 0.35 });
    if (hasDsa) completedModules.push({ name: "DSA Coding", score: dsaScore, weight: 0.35 });
    if (hasQuiz) completedModules.push({ name: "Technical Quiz", score: quizScore, weight: 0.30 });

    const completionCount = completedModules.length;
    if (completionCount === 0) {
        return {
            overallScore: 0,
            completionCount: 0,
            readinessLevel: "Beginner",
            readinessReason:
                "Complete at least one assessment module (Resume Interview, DSA Coding, or Technical Quiz) to calculate your readiness score.",
        };
    }

    const totalWeight = completedModules.reduce((acc, m) => acc + m.weight, 0);
    const weightedAvg =
        completedModules.reduce((acc, m) => acc + m.score * m.weight, 0) / totalWeight;
    const overallScore = Number(weightedAvg.toFixed(1));

    const missing = [];
    if (!hasResume) missing.push("Resume Interview");
    if (!hasDsa) missing.push("DSA Coding Assessment");
    if (!hasQuiz) missing.push("Technical Knowledge Quiz");

    let readinessLevel = "Beginner";
    let readinessReason = "";

    if (overallScore < 45) {
        readinessLevel = "Beginner";
        readinessReason = `Overall score is ${overallScore}% (< 45% threshold). Foundational review across core concepts and problem solving is recommended before live interviews.`;
    } else if (overallScore < 65) {
        readinessLevel = "Developing";
        readinessReason = `Overall score is ${overallScore}% (45%–64% range). Core fundamentals are emerging, with measurable gaps in consistency and edge-case depth.`;
    } else if (overallScore < 80) {
        readinessLevel = "Intermediate";
        readinessReason = `Overall score is ${overallScore}% (65%–79% range). Solid technical baseline with targeted optimization needed to consistently clear senior/competitive loops.`;
    } else if (completionCount < 3) {
        readinessLevel = "Intermediate";
        readinessReason = `Current weighted average is ${overallScore}% (>= 80%), capped at Intermediate until all 3 dimensions are verified. Remaining: ${missing.join(", ")}.`;
    } else {
        readinessLevel = "Interview Ready";
        readinessReason = `Overall weighted score is ${overallScore}% (>= 80% threshold) across all 3 assessment dimensions (Resume ${resumeScore}%, DSA ${dsaScore}%, Quiz ${quizScore}%).`;
    }

    return {
        overallScore,
        completionCount,
        readinessLevel,
        readinessReason,
    };
}

/**
 * Generates AI + factual code evaluation after completing a DSA Coding Assessment.
 * Correctness is strictly anchored to actual sandboxed test case results.
 */
export async function evaluateDsaAssessment(assessment) {
    const questions = assessment.questions || [];
    const passedTotal = questions.reduce((sum, q) => sum + (q.bestTestCasesPassed || 0), 0);
    const totalCases = questions.reduce((sum, q) => sum + (q.totalTestCases || 4), 0);

    const strongTopics = questions
        .filter((q) => (q.bestTestCasesPassed || 0) >= 3)
        .map((q) => q.topic);
    const weakTopics = questions
        .filter((q) => (q.bestTestCasesPassed || 0) < 3)
        .map((q) => q.topic);

    const deterministicFallback = {
        summary: `Passed ${passedTotal} of ${totalCases} test cases across ${questions.length} DSA problems (${assessment.totalScore}%).`,
        strengths:
            strongTopics.length > 0
                ? strongTopics.map((t) => `Solid execution on ${t} problem test cases.`)
                : ["Completed coding session setup and attempted structured problem solving."],
        mistakes:
            weakTopics.length > 0
                ? weakTopics.map((t) => `Failed or unsubmitted test cases in ${t}; verify edge cases and boundary conditions.`)
                : ["No failing test cases detected; continue checking worst-case time/space bounds."],
        optimizations: [
            "Analyze inner loops for redundant scans that can be replaced with hash lookups or two-pointer windows.",
            "Validate empty, single-element, and duplicate boundary inputs before final submission.",
        ],
        topicsToPractice: weakTopics.length > 0 ? weakTopics : ["Dynamic Programming", "Trees"],
        questionReviews: questions.map((q) => ({
            questionSlug: q.questionSlug,
            title: q.title,
            topic: q.topic,
            timeComplexity: q.submitted ? "Analyze dominant loop/recursion depth" : "Not submitted",
            spaceComplexity: q.submitted ? "Analyze auxiliary structures used" : "Not submitted",
            approachQuality:
                q.bestTestCasesPassed === 4
                    ? "Verified Correct (4/4 test cases)"
                    : q.bestTestCasesPassed > 0
                    ? `Partial (${q.bestTestCasesPassed}/4 test cases)`
                    : q.submitted
                    ? "Needs Fix (0/4 test cases)"
                    : "Not Submitted",
            feedback:
                q.bestTestCasesPassed === 4
                    ? `All 4 test cases passed for ${q.title} (${q.topic}). Review whether space usage can be tightened further.`
                    : `Passed ${q.bestTestCasesPassed || 0}/4 test cases (${q.lastExecutionStatus}). Focus on edge cases and algorithmic correctness for ${q.topic}.`,
        })),
    };

    if (!isAiConfigured()) {
        return deterministicFallback;
    }

    try {
        const promptPayload = questions.map((q) => ({
            questionSlug: q.questionSlug,
            title: q.title,
            difficulty: q.difficulty,
            topic: q.topic,
            language: q.lastLanguage,
            submitted: q.submitted,
            testCasesPassed: q.bestTestCasesPassed || 0,
            totalTestCases: q.totalTestCases || 4,
            executionStatus: q.lastExecutionStatus,
            executionTimeMs: q.lastExecutionTime || 0,
            codeSnippet: (q.lastSubmittedCode || q.savedCode?.[q.lastLanguage] || "").slice(0, 1800),
        }));

        const messages = [
            {
                role: "system",
                content: `You are a senior algorithms interviewer reviewing a candidate's DSA coding assessment.
You MUST ground every statement in the actual test execution results provided (do NOT claim a solution passed if testCasesPassed < totalTestCases).
Return strictly valid JSON with this exact schema:
{
  "summary": "2-sentence overview grounded in test pass counts",
  "strengths": ["specific strength 1", "specific strength 2"],
  "mistakes": ["specific mistake or edge-case gap 1", "specific mistake 2"],
  "optimizations": ["concrete optimization suggestion 1", "suggestion 2"],
  "topicsToPractice": ["Topic 1", "Topic 2"],
  "questionReviews": [
    {
      "questionSlug": "slug",
      "title": "title",
      "topic": "topic",
      "timeComplexity": "e.g. O(n)",
      "spaceComplexity": "e.g. O(n)",
      "approachQuality": "Concise label",
      "feedback": "2 concise sentences on correctness, approach, and optimization"
    }
  ]
}`,
            },
            {
                role: "user",
                content: JSON.stringify({
                    totalScore: assessment.totalScore,
                    totalTestCasesPassed: passedTotal,
                    totalTestCasesCount: totalCases,
                    questions: promptPayload,
                }),
            },
        ];

        const raw = await askAi(messages);
        const parsed = safeParseAiJson(raw);
        if (!parsed || !parsed.summary) return deterministicFallback;

        return {
            summary: String(parsed.summary),
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 5) : deterministicFallback.strengths,
            mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 5) : deterministicFallback.mistakes,
            optimizations: Array.isArray(parsed.optimizations) ? parsed.optimizations.slice(0, 5) : deterministicFallback.optimizations,
            topicsToPractice: Array.isArray(parsed.topicsToPractice)
                ? parsed.topicsToPractice.slice(0, 5)
                : deterministicFallback.topicsToPractice,
            questionReviews:
                Array.isArray(parsed.questionReviews) && parsed.questionReviews.length > 0
                    ? parsed.questionReviews
                    : deterministicFallback.questionReviews,
        };
    } catch (error) {
        console.warn("[aiAssessment] DSA AI review fallback used:", error.message);
        return deterministicFallback;
    }
}

/**
 * Generates AI evaluation strictly grounded in deterministic MCQ scores & topic breakdown.
 */
export async function evaluateTechnicalQuiz({ targetRole, score, totalQuestions, percentage, topicBreakdown, missedQuestions }) {
    const strongTopics = topicBreakdown.filter((t) => t.percentage >= 75);
    const weakTopics = topicBreakdown.filter((t) => t.percentage < 75);

    const deterministicFallback = {
        summary: `Scored ${score}/${totalQuestions} (${percentage}%) on the ${targetRole} technical knowledge assessment.`,
        strengths:
            strongTopics.length > 0
                ? strongTopics.map((t) => `Strong accuracy in ${t.topic} (${t.correct}/${t.total}).`)
                : ["Completed the full role-based conceptual benchmark."],
        weaknesses:
            weakTopics.length > 0
                ? weakTopics.map((t) => `Needs review in ${t.topic} (${t.correct}/${t.total} correct).`)
                : ["High conceptual consistency across all evaluated topics."],
        recommendations:
            weakTopics.length > 0
                ? weakTopics.map((t) => `Review core patterns and edge cases in ${t.topic} for ${targetRole} interviews.`)
                : [`Progress to deeper system design and production trade-off questions for ${targetRole}.`],
    };

    if (!isAiConfigured()) {
        return deterministicFallback;
    }

    try {
        const messages = [
            {
                role: "system",
                content: `You are a technical hiring manager reviewing deterministic results of a role-based multiple-choice quiz.
Base your analysis strictly on the exact topic scores and missed questions provided.
Return strictly valid JSON:
{
  "summary": "2 concise sentences summarizing conceptual readiness",
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "recommendations": ["concrete study action 1", "concrete study action 2"]
}`,
            },
            {
                role: "user",
                content: JSON.stringify({
                    targetRole,
                    score,
                    totalQuestions,
                    percentage,
                    topicBreakdown,
                    missedTopics: missedQuestions.map((q) => ({ topic: q.topic, statement: q.statement })),
                }),
            },
        ];

        const raw = await askAi(messages);
        const parsed = safeParseAiJson(raw);
        if (!parsed || !parsed.summary) return deterministicFallback;

        return {
            summary: String(parsed.summary),
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 5) : deterministicFallback.strengths,
            weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.slice(0, 5) : deterministicFallback.weaknesses,
            recommendations: Array.isArray(parsed.recommendations)
                ? parsed.recommendations.slice(0, 5)
                : deterministicFallback.recommendations,
        };
    } catch (error) {
        console.warn("[aiAssessment] Quiz AI review fallback used:", error.message);
        return deterministicFallback;
    }
}

/**
 * Generates centralized cross-module insights and prioritized improvement roadmap.
 */
export async function generateCentralizedInsights({
    targetRole,
    interview,
    codingAssessment,
    quiz,
    scores,
    readiness,
}) {
    // Build factual baseline roadmap ordered by lowest scoring dimension first
    const rankedAreas = [
        {
            area: "DSA & Problem Solving",
            score: codingAssessment ? scores.dsaScore : -1,
            topics:
                codingAssessment?.aiEvaluation?.topicsToPractice?.length > 0
                    ? codingAssessment.aiEvaluation.topicsToPractice
                    : codingAssessment?.questions?.filter((q) => (q.bestTestCasesPassed || 0) < 4).map((q) => q.topic) || [
                          "Arrays & HashMaps",
                          "Sliding Window",
                          "Edge-Case Testing",
                      ],
            action: codingAssessment
                ? `Practice failing DSA patterns (${scores.dsaScore}% score) with emphasis on edge-case coverage and optimal time complexity.`
                : "Complete the 3-problem DSA Coding Challenge to benchmark algorithmic implementation skills.",
        },
        {
            area: `${targetRole || "Role"} Technical Knowledge`,
            score: quiz ? scores.quizScore : -1,
            topics:
                quiz?.topicBreakdown?.filter((t) => t.percentage < 75).map((t) => t.topic) || [
                    "Core Stack Fundamentals",
                    "Architecture & Security",
                ],
            action: quiz
                ? `Reinforce lower-scoring quiz topics (${scores.quizScore}% score) through targeted documentation review and hands-on drills.`
                : "Complete the 10-question Role-Based Technical Quiz to verify stack fundamentals.",
        },
        {
            area: "Resume & Interview Communication",
            score: interview ? scores.resumeInterviewScore : -1,
            topics: ["Project Architecture Explanations", "Structured Trade-off Articulation", "Concise Delivery"],
            action: interview
                ? `Deepen technical trade-off explanations around your resume projects (current resume interview score: ${scores.resumeInterviewScore}%).`
                : "Complete a Resume-Based AI Interview to evaluate verbal clarity and project depth.",
        },
    ].sort((a, b) => a.score - b.score);

    const deterministicRoadmap = rankedAreas.map((item, idx) => ({
        priority: idx + 1,
        area: item.area,
        title: `Priority ${idx + 1}: ${item.area}`,
        action: item.action,
        recommendedTopics: item.topics.slice(0, 4),
    }));

    const deterministicResult = {
        strengths: [
            ...(codingAssessment?.aiEvaluation?.strengths?.slice(0, 2) || []),
            ...(quiz?.aiEvaluation?.strengths?.slice(0, 2) || []),
            ...(interview && scores.resumeInterviewScore >= 70
                ? [`Solid resume interview communication (${scores.resumeInterviewScore}%).`]
                : []),
        ].filter(Boolean),
        weaknesses: [
            ...(codingAssessment?.aiEvaluation?.mistakes?.slice(0, 2) || []),
            ...(quiz?.aiEvaluation?.weaknesses?.slice(0, 2) || []),
            ...(interview && scores.resumeInterviewScore < 70
                ? [`Resume interview explanations need deeper technical specificity (${scores.resumeInterviewScore}%).`]
                : []),
        ].filter(Boolean),
        moduleInsights: {
            resume: interview
                ? [
                      `Scored ${Number(interview.finalScore || 0).toFixed(1)}/10 (${scores.resumeInterviewScore}%) on ${interview.role} (${interview.mode} mode).`,
                      ...(interview.questions || [])
                          .filter((q) => q.feedback)
                          .slice(0, 2)
                          .map((q) => q.feedback),
                  ]
                : ["Resume-Based AI Interview has not been completed yet."],
            dsa: codingAssessment
                ? [
                      codingAssessment.aiEvaluation?.summary ||
                          `Scored ${scores.dsaScore}% (${codingAssessment.totalTestCasesPassed}/${codingAssessment.totalTestCasesCount} test cases passed).`,
                      ...(codingAssessment.aiEvaluation?.strengths?.slice(0, 1) || []),
                      ...(codingAssessment.aiEvaluation?.mistakes?.slice(0, 1) || []),
                  ]
                : ["DSA Coding Challenge has not been completed yet."],
            quiz: quiz
                ? [
                      quiz.aiEvaluation?.summary ||
                          `Scored ${quiz.score}/${quiz.totalQuestions} (${quiz.percentage}%) on ${quiz.targetRole}.`,
                      ...(quiz.topicBreakdown || [])
                          .slice(0, 3)
                          .map((t) => `${t.topic}: ${t.correct}/${t.total} (${t.percentage}%)`),
                  ]
                : ["Technical Knowledge Quiz has not been completed yet."],
        },
        improvementRoadmap: deterministicRoadmap,
    };

    if (deterministicResult.strengths.length === 0) {
        deterministicResult.strengths.push("Active assessment baseline established across completed modules.");
    }
    if (deterministicResult.weaknesses.length === 0) {
        deterministicResult.weaknesses.push("Complete all three assessment dimensions to uncover fine-grained performance gaps.");
    }

    if (!isAiConfigured() || readiness.completionCount === 0) {
        return deterministicResult;
    }

    try {
        const messages = [
            {
                role: "system",
                content: `You are a Principal Engineering Hiring Coach creating a centralized candidate readiness report combining three actual assessments: Resume Interview, DSA Coding Assessment, and Role-Based Technical Quiz.
Use ONLY the real performance data provided. Never invent scores or claim a module was completed if it is null.
Return strictly valid JSON:
{
  "strengths": ["3 concise data-backed strengths"],
  "weaknesses": ["3 concise data-backed weaknesses"],
  "moduleInsights": {
    "resume": ["2-3 specific resume interview insights"],
    "dsa": ["2-3 specific DSA insights"],
    "quiz": ["2-3 specific technical knowledge insights"]
  },
  "improvementRoadmap": [
    {
      "priority": 1,
      "area": "Short area name",
      "title": "Priority 1: ...",
      "action": "Concrete 1-2 sentence study action tied to observed weaknesses",
      "recommendedTopics": ["Topic A", "Topic B", "Topic C"]
    }
  ]
}`,
            },
            {
                role: "user",
                content: JSON.stringify({
                    targetRole: targetRole || "Software Engineer",
                    readiness,
                    scores,
                    resumeInterview: interview
                        ? {
                              role: interview.role,
                              mode: interview.mode,
                              finalScoreOutOf10: interview.finalScore,
                              feedbackSamples: (interview.questions || []).map((q) => ({
                                  score: q.score,
                                  feedback: q.feedback,
                              })),
                          }
                        : null,
                    dsaCoding: codingAssessment
                        ? {
                              scorePercent: codingAssessment.totalScore,
                              testCasesPassed: codingAssessment.totalTestCasesPassed,
                              totalTestCases: codingAssessment.totalTestCasesCount,
                              questions: (codingAssessment.questions || []).map((q) => ({
                                  title: q.title,
                                  topic: q.topic,
                                  difficulty: q.difficulty,
                                  passed: q.bestTestCasesPassed,
                                  status: q.lastExecutionStatus,
                              })),
                              aiEvaluation: codingAssessment.aiEvaluation,
                          }
                        : null,
                    technicalQuiz: quiz
                        ? {
                              targetRole: quiz.targetRole,
                              score: quiz.score,
                              totalQuestions: quiz.totalQuestions,
                              percentage: quiz.percentage,
                              topicBreakdown: quiz.topicBreakdown,
                          }
                        : null,
                }),
            },
        ];

        const raw = await askAi(messages);
        const parsed = safeParseAiJson(raw);
        if (!parsed || !Array.isArray(parsed.improvementRoadmap)) {
            return deterministicResult;
        }

        return {
            strengths: Array.isArray(parsed.strengths) && parsed.strengths.length ? parsed.strengths.slice(0, 5) : deterministicResult.strengths,
            weaknesses: Array.isArray(parsed.weaknesses) && parsed.weaknesses.length ? parsed.weaknesses.slice(0, 5) : deterministicResult.weaknesses,
            moduleInsights: {
                resume: Array.isArray(parsed.moduleInsights?.resume) && parsed.moduleInsights.resume.length
                    ? parsed.moduleInsights.resume
                    : deterministicResult.moduleInsights.resume,
                dsa: Array.isArray(parsed.moduleInsights?.dsa) && parsed.moduleInsights.dsa.length
                    ? parsed.moduleInsights.dsa
                    : deterministicResult.moduleInsights.dsa,
                quiz: Array.isArray(parsed.moduleInsights?.quiz) && parsed.moduleInsights.quiz.length
                    ? parsed.moduleInsights.quiz
                    : deterministicResult.moduleInsights.quiz,
            },
            improvementRoadmap: parsed.improvementRoadmap.slice(0, 4).map((item, idx) => ({
                priority: Number(item.priority) || idx + 1,
                area: String(item.area || `Area ${idx + 1}`),
                title: String(item.title || `Priority ${idx + 1}: ${item.area || "Focus Area"}`),
                action: String(item.action || ""),
                recommendedTopics: Array.isArray(item.recommendedTopics) ? item.recommendedTopics.slice(0, 5) : [],
            })),
        };
    } catch (error) {
        console.warn("[aiAssessment] Centralized AI insights fallback used:", error.message);
        return deterministicResult;
    }
}
