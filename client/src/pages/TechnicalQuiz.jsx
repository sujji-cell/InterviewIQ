import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BsArrowLeft,
  BsArrowRight,
  BsArrowUpRight,
  BsCheckCircleFill,
  BsExclamationTriangle,
  BsXCircleFill,
} from "react-icons/bs";
import AppLayout from "../components/AppLayout.jsx";
import AuthModel from "../components/AuthModel.jsx";
import { ServerUrl } from "../App.jsx";
import { setUserData } from "../redux/userSlice.js";

const OPTION_LETTERS = ["A", "B", "C", "D"];

function QuizResultsView({ quiz, onStartNew, onNavigate }) {
  const ai = quiz.aiEvaluation || {};
  const topicBreakdown = Array.isArray(quiz.topicBreakdown) ? quiz.topicBreakdown : [];
  const selectedAnswers = Array.isArray(quiz.selectedAnswers) ? quiz.selectedAnswers : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate("/quiz")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-2"
          >
            <BsArrowLeft size={13} />
            Back to Technical Quiz Hub
          </button>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Technical Knowledge Report
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Role: <span className="font-semibold text-slate-900">{quiz.targetRole}</span>
            {" · "}
            Completed {quiz.completedAt ? new Date(quiz.completedAt).toLocaleString() : "recently"}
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
            Take Another Quiz
          </button>
        </div>
      </div>

      {/* Deterministic Score KPI Strip */}
      <div className="saas-card grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 rounded-2xl overflow-hidden">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Score</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950">
            {quiz.score ?? 0}
            <span className="text-sm font-normal text-slate-400">/{quiz.totalQuestions || 10}</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Accuracy</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-indigo-700">
            {quiz.percentage ?? 0}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Correct</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-green-600">
            {quiz.correctAnswers ?? 0}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Incorrect</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-red-600">
            {quiz.incorrectAnswers ?? 0}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Unanswered</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-600">
            {quiz.unansweredQuestions ?? 0}
          </p>
        </div>
      </div>

      {/* Topic-Wise Performance Breakdown & AI Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="saas-card rounded-2xl p-6 lg:col-span-7 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-950">
              Topic-Wise Performance
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Deterministic accuracy grouped across technical domains for {quiz.targetRole}.
            </p>
          </div>

          {topicBreakdown.length > 0 && (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicBreakdown} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="topic"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    axisLine={{ stroke: "#cbd5e1" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    formatter={(val, _name, props) => [
                      `${props.payload.correct}/${props.payload.total} (${val}%)`,
                      "Score",
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="percentage" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-slate-100">
            {topicBreakdown.map((t) => (
              <div key={t.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{t.topic}</span>
                  <span className="font-mono-tabular font-semibold text-slate-600">
                    {t.correct}/{t.total} ({t.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      t.percentage >= 75
                        ? "bg-green-600"
                        : t.percentage >= 50
                        ? "bg-amber-500"
                        : "bg-red-600"
                    }`}
                    style={{ width: `${t.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="saas-card rounded-2xl p-6 lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-950">
                AI Technical Assessment
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                {ai.summary || "Your technical knowledge answers have been scored deterministically."}
              </p>
            </div>

            {Array.isArray(ai.strengths) && ai.strengths.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-green-700">
                  Verified Strengths
                </h3>
                <ul className="space-y-1.5 text-xs leading-5 text-slate-700">
                  {ai.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <BsCheckCircleFill size={12} className="mt-1 shrink-0 text-green-600" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(ai.weaknesses) && ai.weaknesses.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-red-700">
                  Focus Areas
                </h3>
                <ul className="space-y-1.5 text-xs leading-5 text-slate-700">
                  {ai.weaknesses.map((w, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <BsExclamationTriangle size={12} className="mt-1 shrink-0 text-amber-600" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(ai.recommendations) && ai.recommendations.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-indigo-700">
                  Next Study Steps
                </h3>
                <ul className="space-y-1.5 text-xs leading-5 text-slate-700">
                  {ai.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <BsArrowRight size={12} className="mt-1 shrink-0 text-slate-400" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Question-by-Question Review */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-950">
          Question-by-Question Answer Review
        </h2>
        <div className="space-y-3">
          {(quiz.questions || []).map((q, idx) => {
            const chosen = selectedAnswers[idx] ?? -1;
            const isCorrect = chosen === q.correctOptionIndex;
            const isUnanswered = chosen === -1;

            return (
              <div key={idx} className="saas-card rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular font-semibold text-slate-500">
                    Q{idx + 1} · {q.topic} · {q.difficulty}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      isCorrect
                        ? "text-green-600"
                        : isUnanswered
                        ? "text-slate-500"
                        : "text-red-600"
                    }`}
                  >
                    {isCorrect ? (
                      <BsCheckCircleFill size={13} />
                    ) : (
                      <BsXCircleFill size={13} />
                    )}
                    {isCorrect ? "Correct" : isUnanswered ? "Unanswered" : "Incorrect"}
                  </span>
                </div>

                <p className="font-display text-sm sm:text-base font-semibold text-slate-950">
                  {q.statement}
                </p>

                <div className="grid gap-2 sm:grid-cols-2">
                  {(q.options || []).map((opt, optIdx) => {
                    const isRightOpt = optIdx === q.correctOptionIndex;
                    const isChosenOpt = optIdx === chosen;
                    return (
                      <div
                        key={optIdx}
                        className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2.5 ${
                          isRightOpt
                            ? "border-green-300 bg-green-50/70 text-green-950 font-medium"
                            : isChosenOpt
                            ? "border-red-300 bg-red-50/70 text-red-950"
                            : "border-slate-200 bg-slate-50/50 text-slate-600"
                        }`}
                      >
                        <span className="font-mono-tabular font-bold shrink-0">
                          {OPTION_LETTERS[optIdx]}.
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isRightOpt && (
                          <span className="text-[11px] font-semibold text-green-700 shrink-0">
                            Correct
                          </span>
                        )}
                        {isChosenOpt && !isRightOpt && (
                          <span className="text-[11px] font-semibold text-red-700 shrink-0">
                            Your choice
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-5 text-slate-600">
                    <span className="font-semibold text-slate-800">Explanation: </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function TechnicalQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const [showAuth, setShowAuth] = useState(false);
  const [supportedRoles, setSupportedRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [pastQuizzes, setPastQuizzes] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const [quiz, setQuiz] = useState(null);
  const [loadingQuiz, setLoadingQuiz] = useState(Boolean(id));
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Active quiz state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(() => Array(10).fill(-1));
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  // Load supported roles once
  useEffect(() => {
    let cancelled = false;
    const fetchRoles = async () => {
      try {
        const res = await axios.get(`${ServerUrl}/api/quiz/roles`);
        if (!cancelled && Array.isArray(res.data?.roles)) {
          setSupportedRoles(res.data.roles);
        }
      } catch (err) {
        console.error("Failed to fetch supported roles:", err);
      }
    };
    fetchRoles();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load quiz by id or past quizzes list
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      if (!userData) {
        setLoadingQuiz(false);
        setLoadingList(false);
        return;
      }

      setErrorMsg("");
      if (id) {
        setLoadingQuiz(true);
        try {
          const res = await axios.get(`${ServerUrl}/api/quiz/${id}`, {
            withCredentials: true,
          });
          if (!cancelled) {
            setQuiz(res.data);
            setAnswers(
              Array.isArray(res.data.selectedAnswers) && res.data.selectedAnswers.length === 10
                ? res.data.selectedAnswers
                : Array(10).fill(-1)
            );
            setCurrentIdx(0);
            setConfirmSubmit(false);
          }
        } catch (err) {
          if (!cancelled) {
            setErrorMsg(err.response?.data?.message || "Unable to load this technical quiz.");
            setQuiz(null);
          }
        } finally {
          if (!cancelled) setLoadingQuiz(false);
        }
      } else {
        setQuiz(null);
        setLoadingQuiz(false);
        setLoadingList(true);
        try {
          const res = await axios.get(`${ServerUrl}/api/quiz/my-quizzes`, {
            withCredentials: true,
          });
          if (!cancelled) {
            setPastQuizzes(Array.isArray(res.data) ? res.data : []);
          }
        } catch (err) {
          console.error("Failed to fetch past quizzes:", err);
        } finally {
          if (!cancelled) setLoadingList(false);
        }
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [id, userData]);

  const effectiveRole = useMemo(() => {
    if (customRole.trim()) return customRole.trim();
    if (selectedRole) return selectedRole;
    if (userData?.targetRole) return userData.targetRole;
    return supportedRoles[0] || "MERN Stack Developer";
  }, [customRole, selectedRole, userData?.targetRole, supportedRoles]);

  const answeredCount = useMemo(
    () => answers.filter((a) => a >= 0 && a <= 3).length,
    [answers]
  );

  const persistAnswers = async (nextAnswers) => {
    if (!quiz || quiz.status === "completed") return;
    try {
      await axios.patch(
        `${ServerUrl}/api/quiz/${quiz._id}/save-answers`,
        { selectedAnswers: nextAnswers },
        { withCredentials: true }
      );
    } catch (err) {
      console.error("Failed to save quiz draft answers:", err);
    }
  };

  const handleStartQuiz = async () => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    setStarting(true);
    setErrorMsg("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/quiz/start`,
        { targetRole: effectiveRole },
        { withCredentials: true }
      );
      if (userData && effectiveRole !== userData.targetRole) {
        dispatch(setUserData({ ...userData, targetRole: effectiveRole }));
      }
      setQuiz(res.data);
      setAnswers(Array(10).fill(-1));
      setCurrentIdx(0);
      setConfirmSubmit(false);
      navigate(`/quiz/${res.data._id}`);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Failed to generate technical quiz.");
    } finally {
      setStarting(false);
    }
  };

  const handleSelectOption = (optionIndex) => {
    const updated = [...answers];
    updated[currentIdx] = optionIndex;
    setAnswers(updated);
    persistAnswers(updated);
  };

  const handleSubmitQuiz = async () => {
    if (!quiz) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/quiz/${quiz._id}/submit`,
        { selectedAnswers: answers },
        { withCredentials: true }
      );
      setQuiz(res.data);
      setConfirmSubmit(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Failed to submit quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  // Completed Quiz Results Mode
  if (quiz && quiz.status === "completed") {
    return (
      <AppLayout title="Technical Quiz Results">
        <QuizResultsView
          quiz={quiz}
          onStartNew={() => navigate("/quiz")}
          onNavigate={(path) => navigate(path)}
        />
      </AppLayout>
    );
  }

  // Active Distraction-Free Quiz Mode
  if (quiz && Array.isArray(quiz.questions) && quiz.questions[currentIdx]) {
    const q = quiz.questions[currentIdx];
    const progressPercent = Math.round((answeredCount / quiz.questions.length) * 100);
    const remainingCount = quiz.questions.length - answeredCount;

    return (
      <AppLayout title="Technical Knowledge Quiz" showFooter={false}>
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          {/* Quiz Header & Progress Bar */}
          <div className="saas-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-indigo-600">{quiz.targetRole}</p>
                <h1 className="font-display text-lg font-bold text-slate-950">
                  Technical Knowledge Assessment
                </h1>
              </div>
              <div className="text-right font-mono-tabular text-xs">
                <p className="font-semibold text-slate-900">
                  Question {currentIdx + 1} / {quiz.questions.length}
                </p>
                <p className="text-slate-500">
                  {answeredCount} answered · {remainingCount} remaining
                </p>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Question Jump Palette */}
            <div className="flex flex-wrap items-center gap-1.5">
              {quiz.questions.map((_item, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = answers[idx] >= 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Jump to question ${idx + 1}`}
                    className={`h-8 w-8 rounded-lg font-mono-tabular text-xs font-semibold transition-all ${
                      isCurrent
                        ? "bg-[#111827] text-white shadow-xs"
                        : isAnswered
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Active Question Card */}
          <motion.section
            key={currentIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="saas-card rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">
                <span className="font-semibold text-slate-800">{q.topic}</span>
                <span aria-hidden="true"> · </span>
                <span>{q.difficulty}</span>
              </p>
              <h2 className="mt-2 font-display text-lg sm:text-xl font-bold leading-snug text-slate-950">
                {q.statement}
              </h2>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
              {(q.options || []).map((option, optIdx) => {
                const selected = answers[currentIdx] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? "border-indigo-500 bg-indigo-50/70 shadow-2xs"
                        : "border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50/70"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-tabular text-xs font-bold ${
                        selected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {OPTION_LETTERS[optIdx]}
                    </span>
                    <span className="text-sm leading-6 text-slate-900">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Footer Navigation & Final Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-40"
              >
                <BsArrowLeft size={14} />
                Previous
              </button>

              <div className="flex items-center gap-2.5">
                {currentIdx < quiz.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(quiz.questions.length - 1, i + 1))}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold"
                  >
                    Next Question
                    <BsArrowRight size={14} />
                  </button>
                ) : !confirmSubmit ? (
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(true)}
                    className="btn-accent inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold"
                  >
                    Submit Quiz
                    <BsArrowRight size={14} />
                  </button>
                ) : null}

                {currentIdx < quiz.questions.length - 1 && !confirmSubmit && (
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(true)}
                    className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs sm:text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                  >
                    Finish & Submit
                  </button>
                )}
              </div>
            </div>

            {confirmSubmit && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-amber-950">
                  {remainingCount > 0
                    ? `You still have ${remainingCount} unanswered question${remainingCount > 1 ? "s" : ""}. Submit anyway to receive your deterministic score?`
                    : "All 10 questions answered. Ready to submit for instant grading and AI review?"}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitQuiz}
                    className="btn-accent rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {submitting ? "Grading Quiz..." : "Confirm Submit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(false)}
                    className="btn-secondary rounded-lg px-3.5 py-2 text-xs font-semibold"
                  >
                    Review Answers
                  </button>
                </div>
              </div>
            )}
          </motion.section>
        </div>
      </AppLayout>
    );
  }

  // Role Selection & Past Quizzes Hub
  return (
    <AppLayout title="Technical Knowledge Quiz">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
        {loadingQuiz ? (
          <div className="saas-card rounded-2xl p-10 space-y-4">
            <div className="saas-skeleton h-6 w-56 rounded" />
            <div className="saas-skeleton h-4 w-80 rounded" />
            <div className="saas-skeleton h-44 w-full rounded-xl" />
          </div>
        ) : (
          <>
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="saas-hero rounded-2xl p-6 sm:p-9 space-y-6"
            >
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-indigo-600">
                  Role-Specific Technical Assessment
                </p>
                <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Technical Knowledge Quiz
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Test your practical command of frameworks, runtimes, databases, and engineering fundamentals across 10 curated multiple-choice questions tailored to your target job role.
                </p>
              </div>

              {/* 10 Supported Roles Grid */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Select your target job role
                  </p>
                  {userData?.targetRole && (
                    <span className="text-xs text-slate-500">
                      Profile role:{" "}
                      <span className="font-semibold text-indigo-700">{userData.targetRole}</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {supportedRoles.map((role) => {
                    const isActive = !customRole.trim() && effectiveRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setSelectedRole(role);
                          setCustomRole("");
                        }}
                        className={`rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all ${
                          isActive
                            ? "border-indigo-500 bg-indigo-50/70 text-slate-950 shadow-2xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200"
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Role Option */}
              <div className="max-w-md space-y-1.5">
                <label
                  htmlFor="custom-role-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Or specify a custom target role
                </label>
                <input
                  id="custom-role-input"
                  type="text"
                  maxLength={80}
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="e.g., DevOps Engineer, iOS Developer, Cloud Architect"
                  className="saas-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              {errorMsg && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  disabled={starting}
                  onClick={handleStartQuiz}
                  className="btn-accent inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {starting ? "Preparing 10 Questions..." : `Start Quiz for ${effectiveRole}`}
                  <BsArrowRight size={15} />
                </button>
                <span className="text-xs text-slate-500">
                  10 MCQs · Topic-wise accuracy breakdown · Instant AI evaluation
                </span>
              </div>
            </motion.section>

            {/* Past Quizzes History */}
            {userData && (
              <section className="space-y-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-950">
                    Your Technical Quiz History
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Revisit past topic breakdowns, explanations, and AI study guidance.
                  </p>
                </div>

                {loadingList ? (
                  <div className="saas-card rounded-2xl p-6 space-y-3">
                    <div className="saas-skeleton h-4 w-52 rounded" />
                    <div className="saas-skeleton h-4 w-64 rounded" />
                  </div>
                ) : pastQuizzes.length === 0 ? (
                  <div className="saas-card rounded-2xl p-8 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      No technical quizzes completed yet.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Pick a role above and complete your first 10-question assessment.
                    </p>
                  </div>
                ) : (
                  <div className="saas-card overflow-hidden rounded-2xl divide-y divide-slate-100">
                    {pastQuizzes.map((q) => (
                      <button
                        key={q._id}
                        type="button"
                        onClick={() => navigate(`/quiz/${q._id}`)}
                        className="group flex w-full flex-col gap-2 px-6 py-4 text-left transition-colors hover:bg-slate-50/90 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-display text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                            {q.targetRole}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(q.createdAt).toLocaleDateString()} · 10 Questions
                          </p>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                          <div className="text-right">
                            <p className="font-mono-tabular text-sm font-bold text-slate-950">
                              {q.status === "completed" ? `${q.percentage}%` : "—"}
                            </p>
                            <p className="font-mono-tabular text-[11px] text-slate-400">
                              {q.status === "completed" ? `${q.score}/${q.totalQuestions}` : "Draft"}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-semibold w-20 text-right ${
                              q.status === "completed" ? "text-green-600" : "text-amber-600"
                            }`}
                          >
                            {q.status === "completed" ? "Completed" : "In progress"}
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

export default TechnicalQuiz;
