import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Editor from "@monaco-editor/react";
import {
  BsArrowCounterclockwise,
  BsArrowRight,
  BsCheckCircleFill,
  BsCloudCheck,
  BsExclamationTriangle,
  BsLockFill,
  BsPlayFill,
  BsTerminal,
  BsXCircleFill,
} from "react-icons/bs";
import { ServerUrl } from "../../App.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";

const LANGUAGES = [
  { id: "javascript", label: "JavaScript", monaco: "javascript" },
  { id: "python", label: "Python", monaco: "python" },
  { id: "java", label: "Java", monaco: "java" },
  { id: "cpp", label: "C++", monaco: "cpp" },
];

const DIFFICULTY_STYLES = {
  Easy: "text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-500/15 dark:border-green-500/30",
  "Easy-Medium":
    "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30",
  Medium:
    "text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-500/15 dark:border-red-500/30",
};

function Stage3DsaChallenge({ session, onSessionUpdated }) {
  const { isDark } = useTheme();
  const [dsa, setDsa] = useState(session?.dsaAssessment || null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [language, setLanguage] = useState(
    session?.dsaAssessment?.questions?.[0]?.lastLanguage ||
      session?.dsaAssessment?.programmingLanguage ||
      session?.programmingLanguage ||
      "javascript"
  );
  const [codeMap, setCodeMap] = useState(() => {
    const initial = {};
    (session?.dsaAssessment?.questions || []).forEach((q, idx) => {
      initial[idx] = { ...(q.savedCode || q.starterCode || {}) };
    });
    return initial;
  });

  const [executionOutput, setExecutionOutput] = useState(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [confirmIncomplete, setConfirmIncomplete] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const saveTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const questions = dsa?.questions || [];
  const currentQuestion = questions[activeIndex];
  const currentCode =
    codeMap[activeIndex]?.[language] ??
    currentQuestion?.starterCode?.[language] ??
    "";

  const scheduleDraftSave = (qIdx, lang, code) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      setSavingDraft(true);
      try {
        await axios.post(
          `${ServerUrl}/api/unified-interview/${session._id}/dsa/save-draft`,
          { questionIndex: qIdx, language: lang, sourceCode: code },
          { withCredentials: true }
        );
      } catch {
        // Silent draft save failure; explicit Run/Submit also saves
      } finally {
        setSavingDraft(false);
      }
    }, 900);
  };

  const handleCodeChange = (val) => {
    const nextCode = val ?? "";
    setCodeMap((prev) => ({
      ...prev,
      [activeIndex]: {
        ...(prev[activeIndex] || {}),
        [language]: nextCode,
      },
    }));
    scheduleDraftSave(activeIndex, language, nextCode);
  };

  const handleSelectQuestion = (idx) => {
    setActiveIndex(idx);
    const nextQ = questions[idx];
    if (nextQ?.lastLanguage) {
      setLanguage(nextQ.lastLanguage);
    }
    setExecutionOutput(null);
    setErrorMsg("");
  };

  const handleResetCode = () => {
    if (!currentQuestion?.starterCode?.[language]) return;
    handleCodeChange(currentQuestion.starterCode[language]);
    setExecutionOutput(null);
  };

  const handleRunCode = async () => {
    if (running || submitting) return;
    if (!currentCode.trim()) {
      setErrorMsg("Please write a solution before running your code.");
      return;
    }
    setErrorMsg("");
    setRunning(true);
    try {
      const res = await axios.post(
        `${ServerUrl}/api/unified-interview/${session._id}/dsa/run`,
        { questionIndex: activeIndex, language, sourceCode: currentCode },
        { withCredentials: true }
      );
      const exec = res.data?.execution ?? res.data;
      if (!exec || typeof exec !== "object" || typeof exec.executionStatus !== "string") {
        throw new Error(
          res.data?.message || res.data?.error || "Unexpected response from code execution server."
        );
      }
      setExecutionOutput({ ...exec, mode: "run" });
    } catch (err) {
      setExecutionOutput(null);
      setErrorMsg(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Code execution failed. Please try again."
      );
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (running || submitting) return;
    if (!currentCode.trim()) {
      setErrorMsg("Please write a solution before submitting your code.");
      return;
    }
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await axios.post(
        `${ServerUrl}/api/unified-interview/${session._id}/dsa/submit`,
        { questionIndex: activeIndex, language, sourceCode: currentCode },
        { withCredentials: true }
      );
      const exec = res.data?.execution ?? res.data;
      if (!exec || typeof exec !== "object" || typeof exec.executionStatus !== "string") {
        throw new Error(
          res.data?.message || res.data?.error || "Unexpected response from code submission server."
        );
      }
      setExecutionOutput({ ...exec, mode: "submit" });

      const qState = res.data?.questionState;
      setDsa((prev) => {
        if (!prev) return prev;
        const nextQuestions = (prev.questions || []).map((q, idx) =>
          idx === activeIndex
            ? {
                ...q,
                submitted: true,
                lastLanguage: language,
                bestTestCasesPassed:
                  qState?.bestTestCasesPassed ??
                  Math.max(q.bestTestCasesPassed || 0, exec.testCasesPassed || 0),
                lastExecutionStatus: qState?.lastExecutionStatus ?? exec.executionStatus,
              }
            : q
        );
        return {
          ...prev,
          totalScore: res.data?.assessmentScore ?? prev.totalScore,
          totalTestCasesPassed: res.data?.totalTestCasesPassed ?? prev.totalTestCasesPassed,
          totalTestCasesCount: res.data?.totalTestCasesCount ?? prev.totalTestCasesCount,
          questions: nextQuestions,
        };
      });
    } catch (err) {
      setExecutionOutput(null);
      setErrorMsg(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Code submission failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const submittedCount = questions.filter((q) => q.submitted).length;

  const finalizeDsaAndProceed = async () => {
    if (completing) return;
    setErrorMsg("");
    setCompleting(true);
    setConfirmIncomplete(false);
    try {
      const res = await axios.post(
        `${ServerUrl}/api/unified-interview/${session._id}/dsa/complete`,
        {},
        { withCredentials: true }
      );
      if (res.data?.session) {
        onSessionUpdated(res.data.session);
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Could not transition to Technical Quiz. Please try again."
      );
      setCompleting(false);
    }
  };

  const handleCompleteClick = () => {
    if (submittedCount < questions.length) {
      setConfirmIncomplete(true);
      return;
    }
    finalizeDsaAndProceed();
  };

  const monacoLanguage =
    LANGUAGES.find((l) => l.id === language)?.monaco || "javascript";

  return (
    <div className="space-y-4">
      {/* Top Question Switcher & Stage Transition Bar */}
      <div className="saas-card rounded-2xl px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {questions.map((q, idx) => {
            const isActive = idx === activeIndex;
            const passedAll = q.submitted && (q.bestTestCasesPassed || 0) === (q.totalTestCases || 4);
            return (
              <button
                key={q.questionSlug || idx}
                type="button"
                onClick={() => handleSelectQuestion(idx)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? "border-[#111827] bg-[#111827] text-white dark:border-indigo-400 dark:bg-indigo-500 dark:text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50 dark:border-[#293548] dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:bg-[#1E293B]"
                }`}
              >
                <span>Q{idx + 1}</span>
                <span className="hidden sm:inline truncate max-w-[140px]">{q.title}</span>
                {q.submitted && (
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      passedAll
                        ? isActive
                          ? "text-green-200"
                          : "text-green-600 dark:text-green-400"
                        : isActive
                        ? "text-amber-200"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {q.bestTestCasesPassed}/{q.totalTestCases || 4}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {savingDraft && (
              <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                <BsCloudCheck size={14} /> Saving...
              </span>
            )}
            <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              {submittedCount}/{questions.length} submitted · {dsa?.totalTestCasesPassed || 0}/
              {dsa?.totalTestCasesCount || 12} tests
            </span>
          </div>

          <button
            type="button"
            onClick={handleCompleteClick}
            disabled={completing}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-60"
          >
            <span>
              {completing
                ? "Finalizing DSA..."
                : submittedCount === questions.length
                ? "Continue to Technical Quiz"
                : "Finish DSA Stage"}
            </span>
            {!completing && <BsArrowRight size={14} />}
          </button>
        </div>
      </div>

      {/* Incomplete Confirmation Banner */}
      {confirmIncomplete && (
        <div
          role="alert"
          className="saas-card rounded-2xl border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <BsExclamationTriangle size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                You have submitted {submittedCount} of {questions.length} coding problems.
              </p>
              <p className="mt-0.5 text-amber-800 dark:text-amber-300/90">
                Any unsubmitted questions will be recorded as Incomplete (0/4 tests) in your final report. Continue to Stage 4 (Technical Quiz)?
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmIncomplete(false)}
              className="btn-secondary rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              Keep Coding
            </button>
            <button
              type="button"
              onClick={finalizeDsaAndProceed}
              disabled={completing}
              className="btn-primary rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              Confirm & Continue
            </button>
          </div>
        </div>
      )}

      {/* Split-Screen Problem Description & Monaco Editor */}
      {currentQuestion && (
        <div className="grid gap-4 lg:grid-cols-12 items-start">
          {/* LEFT PANEL — Question Specification */}
          <section className="saas-card rounded-2xl overflow-hidden lg:col-span-5 flex flex-col max-h-[760px]">
            <div className="border-b border-slate-200 bg-slate-50/70 dark:border-[#293548] dark:bg-[#0F172A]/85 px-5 py-4 space-y-2 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                    DIFFICULTY_STYLES[currentQuestion.difficulty] ||
                    "text-slate-700 bg-slate-100 border-slate-200 dark:text-slate-200 dark:bg-[#1E293B] dark:border-[#293548]"
                  }`}
                >
                  {currentQuestion.difficulty}
                </span>
                <span className="rounded-md border border-indigo-200/80 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                  {currentQuestion.topic}
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                {activeIndex + 1}. {currentQuestion.title}
              </h2>
            </div>

            <div className="overflow-y-auto p-5 space-y-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
              <p className="whitespace-pre-line">{currentQuestion.description}</p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/65 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Input Format
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-700 dark:text-slate-300">
                    {currentQuestion.inputFormat}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/65 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Output Format
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-700 dark:text-slate-300">
                    {currentQuestion.outputFormat}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Examples
                </p>
                {(currentQuestion.examples || []).map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/65 p-3.5 text-xs space-y-1.5"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      Example {idx + 1}
                    </p>
                    <div className="font-mono-tabular space-y-1">
                      <p>
                        <span className="text-slate-500 dark:text-slate-400">Input: </span>
                        <span className="text-slate-900 dark:text-slate-100">{ex.input}</span>
                      </p>
                      <p>
                        <span className="text-slate-500 dark:text-slate-400">Output: </span>
                        <span className="font-semibold text-green-700 dark:text-green-400">
                          {ex.output}
                        </span>
                      </p>
                    </div>
                    {ex.explanation && (
                      <p className="text-slate-600 dark:text-slate-300 leading-5">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          Explanation:{" "}
                        </span>
                        {ex.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Constraints
                </p>
                <ul className="mt-2 space-y-1.5 font-mono-tabular text-xs text-slate-700 dark:text-slate-300">
                  {(currentQuestion.constraints || []).map((c, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pb-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Sample Test Cases
                  </p>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    +2 hidden test cases on Submit
                  </span>
                </div>
                {(currentQuestion.sampleTestCases || []).map((tc) => (
                  <div
                    key={tc.id}
                    className="rounded-xl border border-slate-200/80 bg-white dark:border-[#293548] dark:bg-[#0F172A] px-3.5 py-2.5 font-mono-tabular text-xs"
                  >
                    <p className="text-slate-500 dark:text-slate-400">
                      Case {tc.id}: <span className="text-slate-900 dark:text-slate-100">{tc.input}</span>
                    </p>
                    <p className="mt-1 text-slate-500 dark:text-slate-400">
                      Expected:{" "}
                      <span className="font-semibold text-green-700 dark:text-green-400">
                        {tc.expectedOutput}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* RIGHT PANEL — Monaco Editor & OnlineCompiler.io Console */}
          <section className="saas-card rounded-2xl overflow-hidden lg:col-span-7 flex flex-col">
            <div className="border-b border-slate-200 bg-slate-50/80 dark:border-[#293548] dark:bg-[#0F172A]/85 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="unified-dsa-lang"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Language
                </label>
                <select
                  id="unified-dsa-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="saas-input rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetCode}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  <BsArrowCounterclockwise size={13} />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRunCode}
                  disabled={running || submitting}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
                >
                  <BsPlayFill size={14} className="text-indigo-600 dark:text-indigo-400" />
                  {running ? "Running..." : "Run Code"}
                </button>
                <button
                  type="button"
                  onClick={handleSubmitCode}
                  disabled={running || submitting}
                  className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
                >
                  <BsCheckCircleFill size={12} />
                  {submitting ? "Submitting..." : "Submit Code"}
                </button>
              </div>
            </div>

            <div className="h-[380px] border-b border-slate-200 dark:border-[#293548] bg-white dark:bg-[#1e1e1e]">
              <Editor
                height="100%"
                language={monacoLanguage}
                value={currentCode}
                onChange={handleCodeChange}
                theme={isDark ? "vs-dark" : "light"}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  padding: { top: 12 },
                }}
              />
            </div>

            {/* Execution Console */}
            <div className="bg-slate-50/70 dark:bg-[#0F172A]/85 p-4 space-y-3 min-h-[200px]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <BsTerminal size={14} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Execution Console</span>
                </div>
                {executionOutput && executionOutput.executionStatus && (
                  <span
                    className={`font-mono-tabular text-xs font-bold ${
                      executionOutput.executionStatus === "Accepted"
                        ? "text-green-600 dark:text-green-400"
                        : executionOutput.executionStatus === "Partial Pass"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {executionOutput.executionStatus} · {executionOutput.testCasesPassed ?? 0}/
                    {executionOutput.totalTestCases ?? 0} passed
                    {executionOutput.executionTime > 0
                      ? ` · ${executionOutput.executionTime} ms`
                      : ""}
                  </span>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              {!executionOutput ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click <strong className="text-slate-700 dark:text-slate-200">Run Code</strong> to test against the 2 sample cases, or{" "}
                  <strong className="text-slate-700 dark:text-slate-200">Submit Code</strong> to evaluate all 4 test cases (including 2 hidden tests).
                </p>
              ) : (
                <div className="space-y-2.5">
                  {executionOutput.compileOutput && (
                    <div className="rounded-xl border border-red-200 bg-red-50/80 dark:border-red-500/30 dark:bg-red-500/10 p-3 font-mono-tabular text-xs text-red-800 dark:text-red-300 whitespace-pre-wrap">
                      <p className="font-bold text-red-900 dark:text-red-200 mb-1">
                        Compilation Error
                      </p>
                      {executionOutput.compileOutput}
                    </div>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    {(executionOutput.results || []).map((r) => (
                      <div
                        key={r.testCaseNumber}
                        className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                          r.passed
                            ? "border-green-200 bg-green-50/50 dark:border-green-500/30 dark:bg-green-500/10"
                            : "border-red-200 bg-red-50/50 dark:border-red-500/30 dark:bg-red-500/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                            {r.passed ? (
                              <BsCheckCircleFill size={12} className="text-green-600 dark:text-green-400" />
                            ) : (
                              <BsXCircleFill size={12} className="text-red-600 dark:text-red-400" />
                            )}
                            Case {r.testCaseNumber}
                            {r.isHidden && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                <BsLockFill size={9} /> Hidden
                              </span>
                            )}
                          </span>
                          <span
                            className={`font-mono-tabular text-[11px] font-semibold ${
                              r.passed
                                ? "text-green-700 dark:text-green-400"
                                : "text-red-700 dark:text-red-400"
                            }`}
                          >
                            {r.status}
                            {r.executionTime ? ` · ${r.executionTime}ms` : ""}
                          </span>
                        </div>

                        {!r.isHidden && (
                          <div className="font-mono-tabular text-[11px] space-y-0.5 text-slate-600 dark:text-slate-300">
                            <p className="truncate">Input: {r.input}</p>
                            <p className="truncate">Expected: {r.expectedOutput}</p>
                            <p className="truncate">
                              Actual: {r.actualOutput || (r.stderr ? "(error)" : "(empty)")}
                            </p>
                          </div>
                        )}

                        {(r.compileOutput || r.stderr || r.error) && (
                          <p className="font-mono-tabular text-[11px] text-red-700 dark:text-red-300 break-words">
                            {r.compileOutput || r.stderr || r.error}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Stage3DsaChallenge;
