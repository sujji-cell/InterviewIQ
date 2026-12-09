import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import Editor from "@monaco-editor/react";
import { motion } from "motion/react";
import {
  BsArrowLeft,
  BsArrowRight,
  BsArrowUpRight,
  BsCheckCircleFill,
  BsClock,
  BsCodeSlash,
  BsPlayFill,
  BsArrowCounterclockwise,
  BsSendCheck,
  BsTerminal,
  BsXCircleFill,
  BsExclamationTriangle,
  BsShieldCheck,
} from "react-icons/bs";
import AppLayout from "../components/AppLayout.jsx";
import AuthModel from "../components/AuthModel.jsx";
import { ServerUrl } from "../App.jsx";

const LANGUAGES = [
  { id: "javascript", label: "JavaScript (Node.js)", monaco: "javascript" },
  { id: "python", label: "Python 3", monaco: "python" },
  { id: "java", label: "Java", monaco: "java" },
  { id: "cpp", label: "C++ (GCC)", monaco: "cpp" },
];

function formatTimer(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getDifficultyColor(difficulty) {
  if (difficulty === "Easy") return "text-green-600";
  if (difficulty === "Easy-Medium") return "text-amber-600";
  return "text-red-600";
}

function DsaCompletedView({ assessment, onStartNew, onNavigate }) {
  const ai = assessment.aiEvaluation || {};
  const questionFeedback = Array.isArray(ai.questionFeedback) ? ai.questionFeedback : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate("/dsa")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-2"
          >
            <BsArrowLeft size={13} />
            Back to DSA Hub
          </button>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            DSA Coding Assessment Results
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Completed {assessment.completedAt ? new Date(assessment.completedAt).toLocaleString() : "recently"}
            {" · "}
            Primary language: <span className="font-medium text-slate-800 uppercase">{assessment.programmingLanguage}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate("/performance")}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            Centralized Report
            <BsArrowRight size={14} />
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            New DSA Challenge
          </button>
        </div>
      </div>

      {/* Deterministic KPI Summary */}
      <div className="saas-card grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 rounded-2xl overflow-hidden">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Overall DSA score</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-indigo-700">
            {assessment.totalScore ?? 0}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Test cases passed</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950">
            {assessment.totalTestCasesPassed ?? 0}
            <span className="text-sm font-normal text-slate-400">
              /{assessment.totalTestCasesCount ?? 12}
            </span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Problems evaluated</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950">
            {(assessment.questions || []).filter((q) => q.submitted).length}
            <span className="text-sm font-normal text-slate-400">/3</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Topics assessed</p>
          <p className="mt-1 text-xs font-semibold text-slate-800 leading-5">
            {(assessment.questions || []).map((q) => q.topic).join(" · ")}
          </p>
        </div>
      </div>

      {/* Per-Question Breakdown */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-950">
          Problem-by-Problem Evaluation
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {(assessment.questions || []).map((q, idx) => {
            const fb = questionFeedback.find((item) => item.title === q.title) || questionFeedback[idx];
            return (
              <div key={q.questionSlug || idx} className="saas-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-tabular font-semibold text-slate-400">
                      Question {idx + 1} / 3
                    </span>
                    <span className={`font-semibold ${getDifficultyColor(q.difficulty)}`}>
                      {q.difficulty}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-950">
                    {q.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {q.topic} · {q.lastExecutionStatus || "Not Submitted"}
                  </p>

                  <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">Passed test cases</span>
                    <span className="font-mono-tabular text-base font-bold text-slate-950">
                      {q.bestTestCasesPassed ?? 0}/{q.totalTestCases ?? 4}
                    </span>
                  </div>

                  {fb && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Est. complexity</span>
                        <span className="font-mono-tabular font-semibold text-slate-800">
                          {fb.timeComplexity || "—"} / {fb.spaceComplexity || "—"}
                        </span>
                      </div>
                      {fb.feedback && (
                        <p className="text-slate-600 leading-5">{fb.feedback}</p>
                      )}
                    </div>
                  )}
                </div>

                {Array.isArray(q.lastTestResults) && q.lastTestResults.length > 0 && (
                  <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-100">
                    {q.lastTestResults.map((tc) => (
                      <div
                        key={tc.testCaseNumber}
                        className={`rounded-md px-2 py-1 text-center font-mono-tabular text-[11px] font-semibold ${
                          tc.passed
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        TC {tc.testCaseNumber}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Code Review Summary */}
      <section className="saas-card rounded-2xl p-6 space-y-6">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-950">
            AI Code Quality & Algorithmic Review
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            {ai.summary || "Your solutions were evaluated deterministically against all 12 test cases."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 border-t border-slate-100 pt-5">
          <div className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-green-700">
              Strengths
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {(ai.strengths || []).map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <BsCheckCircleFill size={13} className="mt-1 shrink-0 text-green-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-red-700">
              Gaps & Mistakes
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {(ai.mistakes || []).map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <BsExclamationTriangle size={13} className="mt-1 shrink-0 text-amber-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-indigo-700">
              Suggested Optimizations
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {(ai.optimizations || []).map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <BsArrowRight size={13} className="mt-1 shrink-0 text-slate-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {Array.isArray(ai.recommendedTopics) && ai.recommendedTopics.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-medium text-slate-500">
              Recommended DSA Topics to Practice:{" "}
              <span className="font-semibold text-slate-900">
                {ai.recommendedTopics.join(" · ")}
              </span>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function DsaChallenge() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const [showAuth, setShowAuth] = useState(false);
  const [selectedStartLang, setSelectedStartLang] = useState("javascript");
  const [pastAssessments, setPastAssessments] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const [assessment, setAssessment] = useState(null);
  const [loadingAssessment, setLoadingAssessment] = useState(Boolean(id));
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Active editor state
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeLanguage, setActiveLanguage] = useState("javascript");
  const [codeDrafts, setCodeDrafts] = useState({}); // { "0:javascript": "..." }
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(2700);

  const editorRef = useRef(null);

  const hydrateDraftsFromAssessment = useCallback((data) => {
    const drafts = {};
    (data.questions || []).forEach((q, idx) => {
      LANGUAGES.forEach((lang) => {
        drafts[`${idx}:${lang.id}`] =
          q.savedCode?.[lang.id] ?? q.starterCode?.[lang.id] ?? "";
      });
    });
    setCodeDrafts(drafts);
    const firstLang = data.questions?.[0]?.lastLanguage || data.programmingLanguage || "javascript";
    setActiveLanguage(firstLang);
    setActiveIndex(0);
    setConsoleOutput(null);
    setConfirmComplete(false);
    setConfirmReset(false);

    if (data.startedAt && data.status !== "completed") {
      const elapsed = Math.floor((Date.now() - new Date(data.startedAt).getTime()) / 1000);
      setRemainingSeconds(Math.max(0, (data.durationSeconds || 2700) - elapsed));
    }
  }, []);

  // Load assessment if URL has :id, otherwise load past assessments list
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      if (!userData) {
        setLoadingAssessment(false);
        setLoadingList(false);
        return;
      }

      setErrorMsg("");
      if (id) {
        setLoadingAssessment(true);
        try {
          const res = await axios.get(`${ServerUrl}/api/dsa/${id}`, {
            withCredentials: true,
          });
          if (!cancelled) {
            setAssessment(res.data);
            hydrateDraftsFromAssessment(res.data);
          }
        } catch (err) {
          if (!cancelled) {
            setErrorMsg(
              err.response?.data?.message || "Unable to load this DSA coding assessment."
            );
            setAssessment(null);
          }
        } finally {
          if (!cancelled) setLoadingAssessment(false);
        }
      } else {
        setAssessment(null);
        setLoadingAssessment(false);
        setLoadingList(true);
        try {
          const res = await axios.get(`${ServerUrl}/api/dsa/my-assessments`, {
            withCredentials: true,
          });
          if (!cancelled) {
            setPastAssessments(Array.isArray(res.data) ? res.data : []);
          }
        } catch (err) {
          console.error("Failed to fetch past DSA assessments:", err);
        } finally {
          if (!cancelled) setLoadingList(false);
        }
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [id, userData, hydrateDraftsFromAssessment]);

  // Countdown timer for active in-progress assessment
  useEffect(() => {
    if (!assessment || assessment.status === "completed") return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [assessment]);

  const currentQuestion = assessment?.questions?.[activeIndex] || null;
  const currentCodeKey = `${activeIndex}:${activeLanguage}`;
  const currentCode =
    codeDrafts[currentCodeKey] ??
    currentQuestion?.starterCode?.[activeLanguage] ??
    "";

  const currentMonacoLang = useMemo(() => {
    return LANGUAGES.find((l) => l.id === activeLanguage)?.monaco || "javascript";
  }, [activeLanguage]);

  const persistDraft = async (qIdx, lang, code) => {
    if (!assessment || assessment.status === "completed") return;
    setSaveState("saving");
    try {
      await axios.patch(
        `${ServerUrl}/api/dsa/${assessment._id}/save-code`,
        {
          questionIndex: qIdx,
          language: lang,
          sourceCode: code,
        },
        { withCredentials: true }
      );
      setSaveState("saved");
    } catch (err) {
      console.error("Draft save failed:", err);
      setSaveState("idle");
    }
  };

  const handleStartAssessment = async () => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    setStarting(true);
    setErrorMsg("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/dsa/start`,
        {
          language: selectedStartLang,
          targetRole: userData.targetRole || "",
        },
        { withCredentials: true }
      );
      setAssessment(res.data);
      hydrateDraftsFromAssessment(res.data);
      navigate(`/dsa/${res.data._id}`);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Failed to start DSA coding assessment.");
    } finally {
      setStarting(false);
    }
  };

  const handleSwitchQuestion = async (nextIndex) => {
    if (nextIndex === activeIndex || !assessment) return;
    // Save current code draft silently without submitting
    await persistDraft(activeIndex, activeLanguage, currentCode);
    setActiveIndex(nextIndex);
    const nextLang = assessment.questions?.[nextIndex]?.lastLanguage || activeLanguage;
    setActiveLanguage(nextLang);
    setConfirmReset(false);
    setConsoleOutput(null);
  };

  const handleLanguageChange = async (newLang) => {
    if (newLang === activeLanguage || !assessment) return;
    await persistDraft(activeIndex, activeLanguage, currentCode);
    setActiveLanguage(newLang);
    setConfirmReset(false);
  };

  const handleCodeChange = (value) => {
    setCodeDrafts((prev) => ({
      ...prev,
      [currentCodeKey]: value ?? "",
    }));
    setSaveState("idle");
  };

  const handleResetCode = () => {
    if (!currentQuestion) return;
    const starter = currentQuestion.starterCode?.[activeLanguage] ?? "";
    setCodeDrafts((prev) => ({
      ...prev,
      [currentCodeKey]: starter,
    }));
    setConfirmReset(false);
    setSaveState("idle");
  };

  const handleFormatCode = () => {
    if (editorRef.current) {
      editorRef.current.getAction("editor.action.formatDocument")?.run();
    }
  };

  const handleRunCode = async () => {
    if (!assessment || !currentQuestion) return;
    setRunning(true);
    setErrorMsg("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/dsa/${assessment._id}/run`,
        {
          questionIndex: activeIndex,
          language: activeLanguage,
          sourceCode: currentCode,
        },
        { withCredentials: true }
      );
      setConsoleOutput({
        type: "run",
        ...res.data,
      });
      setSaveState("saved");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Code execution failed. Please try again.");
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!assessment || !currentQuestion) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/dsa/${assessment._id}/submit`,
        {
          questionIndex: activeIndex,
          language: activeLanguage,
          sourceCode: currentCode,
        },
        { withCredentials: true }
      );

      const { execution, assessmentScore, totalTestCasesPassed, totalTestCasesCount, questionState } =
        res.data;

      setConsoleOutput({
        type: "submit",
        ...execution,
      });
      setSaveState("saved");

      setAssessment((prev) => {
        if (!prev) return prev;
        const updatedQuestions = prev.questions.map((q, idx) =>
          idx === activeIndex
            ? {
                ...q,
                attempted: true,
                submitted: true,
                bestTestCasesPassed: questionState.bestTestCasesPassed,
                lastExecutionStatus: questionState.lastExecutionStatus,
                lastTestResults: execution.results,
              }
            : q
        );
        return {
          ...prev,
          totalScore: assessmentScore,
          totalTestCasesPassed,
          totalTestCasesCount,
          questions: updatedQuestions,
        };
      });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Submission failed. Please check your code and retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteAssessment = async () => {
    if (!assessment) return;
    setCompleting(true);
    setErrorMsg("");
    try {
      await persistDraft(activeIndex, activeLanguage, currentCode);
      const res = await axios.post(
        `${ServerUrl}/api/dsa/${assessment._id}/complete`,
        {},
        { withCredentials: true }
      );
      setAssessment(res.data);
      setConfirmComplete(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Failed to finalize assessment.");
    } finally {
      setCompleting(false);
    }
  };

  // Render Completed Review Mode
  if (assessment && assessment.status === "completed") {
    return (
      <AppLayout title="DSA Coding Results">
        <DsaCompletedView
          assessment={assessment}
          onStartNew={() => navigate("/dsa")}
          onNavigate={(path) => navigate(path)}
        />
      </AppLayout>
    );
  }

  // Render Active Split-Screen Coding IDE
  if (assessment && currentQuestion) {
    const submittedCount = assessment.questions.filter((q) => q.submitted).length;

    return (
      <AppLayout title="DSA Coding Challenge" showFooter={false}>
        <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50/60">
          {/* Top Coding Assessment Control Bar */}
          <div className="sticky top-16 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
              {/* Question Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {assessment.questions.map((q, idx) => {
                  const isActive = idx === activeIndex;
                  const passedAll = q.submitted && q.bestTestCasesPassed === q.totalTestCases;
                  return (
                    <button
                      key={q.questionSlug || idx}
                      type="button"
                      onClick={() => handleSwitchQuestion(idx)}
                      className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                        isActive
                          ? "bg-[#111827] text-white shadow-xs"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                      }`}
                    >
                      <span className="font-mono-tabular">Question {idx + 1} / 3</span>
                      <span
                        className={`text-[11px] font-mono-tabular ${
                          isActive
                            ? "text-indigo-300"
                            : passedAll
                            ? "text-green-600"
                            : q.submitted
                            ? "text-amber-600"
                            : "text-slate-500"
                        }`}
                      >
                        {q.submitted ? `${q.bestTestCasesPassed}/${q.totalTestCases}` : q.difficulty}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Timer, Save State, and Complete */}
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
                  <BsShieldCheck size={14} className="text-indigo-600" />
                  <span>
                    {saveState === "saving"
                      ? "Saving draft..."
                      : saveState === "saved"
                      ? "Draft saved"
                      : `${submittedCount}/3 submitted`}
                  </span>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono-tabular text-xs font-semibold ${
                    remainingSeconds < 300
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-slate-200 bg-slate-50 text-slate-800"
                  }`}
                >
                  <BsClock size={12} />
                  {formatTimer(remainingSeconds)}
                </div>

                {!confirmComplete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmComplete(true)}
                    className="btn-accent rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap"
                  >
                    Finish Assessment
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1">
                    <span className="text-xs font-medium text-amber-900">
                      Finalize & score now?
                    </span>
                    <button
                      type="button"
                      disabled={completing}
                      onClick={handleCompleteAssessment}
                      className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      {completing ? "Grading..." : "Confirm"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmComplete(false)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="mx-auto mt-3 w-full max-w-[1600px] px-4 sm:px-6">
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800 flex items-center justify-between gap-3">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => setErrorMsg("")}
                  className="text-rose-600 hover:text-rose-900 font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Split-Screen IDE Layout */}
          <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-12">
            {/* LEFT PANEL — Question Description */}
            <section className="saas-card flex flex-col rounded-2xl overflow-hidden lg:col-span-5 lg:max-h-[calc(100vh-9.5rem)]">
              <div className="border-b border-slate-200/80 px-5 py-4 bg-white">
                <p className="text-xs font-medium text-slate-500">
                  <span className={`font-semibold ${getDifficultyColor(currentQuestion.difficulty)}`}>
                    {currentQuestion.difficulty}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span className="text-slate-700 font-medium">{currentQuestion.topic}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono-tabular">
                    {currentQuestion.totalTestCases || 4} test cases
                  </span>
                </p>
                <h1 className="mt-1.5 font-display text-lg font-bold text-slate-950 sm:text-xl">
                  {activeIndex + 1}. {currentQuestion.title}
                </h1>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 text-sm leading-6 text-slate-700">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Problem Description
                  </h2>
                  <p className="mt-2">{currentQuestion.description}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-3.5">
                    <h3 className="text-xs font-semibold text-slate-900">Input Format</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {currentQuestion.inputFormat}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-3.5">
                    <h3 className="text-xs font-semibold text-slate-900">Output Format</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {currentQuestion.outputFormat}
                    </p>
                  </div>
                </div>

                {/* Examples */}
                <div className="space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Examples
                  </h2>
                  {(currentQuestion.examples || []).map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 text-xs"
                    >
                      <p className="font-semibold text-slate-800">Example {idx + 1}</p>
                      <div className="font-mono-tabular space-y-1">
                        <p>
                          <span className="text-slate-500">Input: </span>
                          <span className="text-slate-900">{ex.input}</span>
                        </p>
                        <p>
                          <span className="text-slate-500">Output: </span>
                          <span className="font-semibold text-green-700">{ex.output}</span>
                        </p>
                      </div>
                      {ex.explanation && (
                        <p className="text-slate-600 leading-5">
                          <span className="font-semibold text-slate-700">Explanation: </span>
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Constraints */}
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Constraints
                  </h2>
                  <ul className="mt-2 space-y-1.5 font-mono-tabular text-xs text-slate-700">
                    {(currentQuestion.constraints || []).map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Available Sample Test Cases */}
                <div className="space-y-2.5 pb-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Sample Test Cases
                    </h2>
                    <span className="text-[11px] text-slate-400">
                      +2 hidden test cases on Submit
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(currentQuestion.sampleTestCases || []).map((tc) => (
                      <div
                        key={tc.id}
                        className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 font-mono-tabular text-xs"
                      >
                        <p className="text-slate-500">
                          Case {tc.id}: <span className="text-slate-900">{tc.input}</span>
                        </p>
                        <p className="mt-1 text-slate-500">
                          Expected: <span className="font-semibold text-green-700">{tc.expectedOutput}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* RIGHT PANEL — Monaco Editor & Execution Console */}
            <section className="flex flex-col gap-4 lg:col-span-7 lg:max-h-[calc(100vh-9.5rem)]">
              {/* Editor Card */}
              <div className="saas-card flex flex-col flex-1 min-h-[380px] rounded-2xl overflow-hidden">
                {/* Editor Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <label htmlFor="dsa-language-select" className="sr-only">
                      Programming Language
                    </label>
                    <select
                      id="dsa-language-select"
                      value={activeLanguage}
                      onChange={(e) => handleLanguageChange(e.target.value)}
                      className="saas-input rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang.id} value={lang.id}>
                          {lang.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleFormatCode}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    >
                      Format
                    </button>

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                      >
                        <BsArrowCounterclockwise size={12} />
                        Reset
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs">
                        <span className="text-rose-800 font-medium">Reset to starter?</span>
                        <button
                          type="button"
                          onClick={handleResetCode}
                          className="font-semibold text-rose-700 hover:underline"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="text-slate-600 hover:text-slate-900"
                        >
                          No
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={running || submitting}
                        onClick={handleRunCode}
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
                      >
                        <BsPlayFill size={14} className="text-indigo-600" />
                        {running ? "Running..." : "Run Code"}
                      </button>

                      <button
                        type="button"
                        disabled={running || submitting}
                        onClick={handleSubmitCode}
                        className="btn-accent inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
                      >
                        <BsSendCheck size={13} />
                        {submitting ? "Evaluating..." : "Submit Code"}
                      </button>
                  </div>
                </div>

                {/* Monaco Code Editor Surface */}
                <div className="flex-1 min-h-[300px] bg-[#1e1e1e]">
                  <Editor
                    height="100%"
                    language={currentMonacoLang}
                    theme="vs-dark"
                    value={currentCode}
                    onChange={handleCodeChange}
                    onMount={(editor) => {
                      editorRef.current = editor;
                    }}
                    options={{
                      fontSize: 13.5,
                      fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                      minimap: { enabled: false },
                      lineNumbers: "on",
                      tabSize: 2,
                      insertSpaces: true,
                      automaticLayout: true,
                      scrollBeyondLastLine: false,
                      wordWrap: "on",
                      padding: { top: 14, bottom: 14 },
                      smoothScrolling: true,
                    }}
                  />
                </div>
              </div>

              {/* Output Console & Test Case Results */}
              <div className="saas-card rounded-2xl overflow-hidden shrink-0 max-h-[290px] flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-4 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <BsTerminal size={13} className="text-indigo-600" />
                    <span>
                      {consoleOutput
                        ? consoleOutput.type === "submit"
                          ? "Submission Results (All 4 Test Cases)"
                          : "Sample Test Execution Output"
                        : "Execution Console"}
                    </span>
                  </div>

                  {consoleOutput && (
                    <div className="flex items-center gap-3 font-mono-tabular text-xs">
                      <span
                        className={`font-semibold ${
                          consoleOutput.testCasesPassed === consoleOutput.totalTestCases
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {consoleOutput.executionStatus}
                      </span>
                      <span className="text-slate-600">
                        {consoleOutput.testCasesPassed}/{consoleOutput.totalTestCases} Passed
                      </span>
                      {consoleOutput.executionTime > 0 && (
                        <span className="text-slate-500">{consoleOutput.executionTime} ms</span>
                      )}
                      {consoleOutput.memoryUsage > 0 && (
                        <span className="text-slate-500">{consoleOutput.memoryUsage} KB</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {running || submitting ? (
                    <div className="flex items-center gap-3 text-xs text-slate-600 py-4">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                      <span>
                        {submitting
                          ? "Evaluating your code in an isolated sandbox against all 4 assessment test cases..."
                          : "Executing sample test cases in isolated sandbox..."}
                      </span>
                    </div>
                  ) : !consoleOutput ? (
                    <p className="text-xs text-slate-500 py-2">
                      Click <span className="font-semibold text-slate-800">Run Code</span> to test against sample cases, or{" "}
                      <span className="font-semibold text-slate-800">Submit Code</span> to evaluate against all 4 assessment test cases.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {consoleOutput.compileOutput && (
                        <div className="rounded-xl border border-red-200 bg-red-50/70 p-3 space-y-1.5">
                          <p className="text-xs font-semibold text-red-700">Compilation Output</p>
                          <pre className="max-h-24 overflow-auto rounded-lg bg-[#111827] p-2.5 font-mono-tabular text-[11px] text-red-300 whitespace-pre-wrap">
                            {consoleOutput.compileOutput}
                          </pre>
                        </div>
                      )}

                      <div className="grid gap-2 sm:grid-cols-2">
                        {(consoleOutput.results || []).map((r) => {
                          const errorDetail = r.compileOutput || r.stderr || r.error || "";
                          return (
                            <div
                              key={r.testCaseNumber}
                              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                                r.passed
                                  ? "border-green-200 bg-green-50/50"
                                  : "border-red-200 bg-red-50/50"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                                  {r.passed ? (
                                    <BsCheckCircleFill size={13} className="text-green-600 shrink-0" />
                                  ) : (
                                    <BsXCircleFill size={13} className="text-red-600 shrink-0" />
                                  )}
                                  Test Case {r.testCaseNumber}: {r.status || (r.passed ? "Passed" : "Failed")}
                                </span>
                                <span className="font-mono-tabular text-[11px] text-slate-500 shrink-0">
                                  {r.isHidden ? "Hidden" : "Sample"}
                                  {r.executionTime ? ` · ${r.executionTime}ms` : ""}
                                </span>
                              </div>

                              {!r.isHidden && (
                                <div className="mt-2 space-y-1 font-mono-tabular text-[11px]">
                                  <p className="text-slate-600 truncate">
                                    Input: <span className="text-slate-900">{r.input}</span>
                                  </p>
                                  <p className="text-slate-600">
                                    Expected: <span className="text-green-700 font-semibold">{r.expectedOutput}</span>
                                  </p>
                                  <p className="text-slate-600">
                                    Output:{" "}
                                    <span className={r.passed ? "text-green-700" : "text-red-700"}>
                                      {r.actualOutput || "(empty)"}
                                    </span>
                                  </p>
                                </div>
                              )}

                              {!r.isHidden && errorDetail && !consoleOutput.compileOutput && (
                                <pre className="mt-2 max-h-20 overflow-auto rounded-lg bg-[#111827] p-2 font-mono-tabular text-[11px] text-red-300 whitespace-pre-wrap">
                                  {errorDetail}
                                </pre>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Render Pre-Assessment Start Hub & History
  return (
    <AppLayout title="DSA Coding Challenge">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
        {loadingAssessment ? (
          <div className="saas-card rounded-2xl p-10 space-y-4">
            <div className="saas-skeleton h-6 w-64 rounded" />
            <div className="saas-skeleton h-4 w-96 rounded" />
            <div className="saas-skeleton h-48 w-full rounded-xl" />
          </div>
        ) : (
          <>
            {/* Hero Setup Card */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="saas-hero rounded-2xl overflow-hidden"
            >
              <div className="px-6 py-8 sm:px-9 sm:py-10 space-y-6">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold tracking-wide text-indigo-600">
                      Live Sandboxed Coding Assessment
                    </p>
                    <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                      DSA Coding Challenge
                    </h1>
                    <p className="mt-2.5 text-sm leading-6 text-slate-600">
                      Solve three curated Data Structures and Algorithms problems in a split-screen Monaco code editor with real test case execution and AI complexity review.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4 min-w-[260px] space-y-2 text-xs">
                    <p className="font-semibold text-slate-900">Assessment Blueprint</p>
                    <div className="flex justify-between text-slate-600">
                      <span>Question 1</span>
                      <span className="font-semibold text-green-600">Easy</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Question 2</span>
                      <span className="font-semibold text-amber-600">Easy-Medium</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Question 3</span>
                      <span className="font-semibold text-red-600">Medium</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-slate-600">
                      <span>Test cases per question</span>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        4 (2 sample + 2 hidden)
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Time limit</span>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        45 minutes
                      </span>
                    </div>
                  </div>
                </div>

                {/* Preferred Language Selector */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-700">
                    Choose your starting programming language (you can switch anytime per question)
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {LANGUAGES.map((lang) => {
                      const active = selectedStartLang === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => setSelectedStartLang(lang.id)}
                          className={`rounded-xl border px-4 py-3 text-left transition-all ${
                            active
                              ? "border-indigo-500 bg-indigo-50/70 text-slate-950 shadow-2xs"
                              : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <BsCodeSlash
                              size={15}
                              className={active ? "text-indigo-600" : "text-slate-400"}
                            />
                            <span className="text-xs sm:text-sm font-semibold">{lang.label}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={starting}
                    onClick={handleStartAssessment}
                    className="btn-accent inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
                  >
                    {starting ? "Preparing 3 distinct problems..." : "Start DSA Assessment"}
                    <BsArrowRight size={15} />
                  </button>
                  <span className="text-xs text-slate-500">
                    3 distinct DSA topics · Drafts auto-saved when switching questions
                  </span>
                </div>
              </div>
            </motion.section>

            {/* Recent DSA Assessments */}
            {userData && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-slate-950">
                      Your DSA Coding Sessions
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Resume an in-progress challenge or inspect completed test case results and AI reviews.
                    </p>
                  </div>
                </div>

                {loadingList ? (
                  <div className="saas-card rounded-2xl p-6 space-y-3">
                    <div className="saas-skeleton h-4 w-52 rounded" />
                    <div className="saas-skeleton h-4 w-72 rounded" />
                  </div>
                ) : pastAssessments.length === 0 ? (
                  <div className="saas-card rounded-2xl p-8 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      No DSA coding assessments attempted yet.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Start your first 3-problem coding challenge above to benchmark your algorithmic readiness.
                    </p>
                  </div>
                ) : (
                  <div className="saas-card overflow-hidden rounded-2xl divide-y divide-slate-100">
                    {pastAssessments.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => navigate(`/dsa/${item._id}`)}
                        className="group flex w-full flex-col gap-2 px-6 py-4 text-left transition-colors hover:bg-slate-50/90 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                            {(item.topics || []).join(" · ") || "DSA Coding Challenge"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            <span className="uppercase font-mono-tabular">{item.programmingLanguage}</span>
                            {" · "}
                            {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                          <div className="text-right">
                            <p className="font-mono-tabular text-sm font-bold text-slate-950">
                              {item.totalScore ?? 0}%
                            </p>
                            <p className="font-mono-tabular text-[11px] text-slate-400">
                              {item.totalTestCasesPassed ?? 0}/{item.totalTestCasesCount ?? 12} tests
                            </p>
                          </div>
                          <span
                            className={`text-xs font-semibold w-20 text-right ${
                              item.status === "completed" ? "text-green-600" : "text-amber-600"
                            }`}
                          >
                            {item.status === "completed" ? "Completed" : "In progress"}
                          </span>
                          <BsArrowUpRight
                            size={14}
                            className="text-slate-400 group-hover:text-indigo-600 transition-colors"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </AppLayout>
  );
}

export default DsaChallenge;
