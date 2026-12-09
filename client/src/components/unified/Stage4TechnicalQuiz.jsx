import { useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import {
  BsArrowLeft,
  BsArrowRight,
  BsCheckCircleFill,
  BsExclamationCircle,
} from "react-icons/bs";
import { ServerUrl } from "../../App.jsx";

function Stage4TechnicalQuiz({ session, onSessionUpdated }) {
  const quiz = session?.technicalQuiz;
  const questions = quiz?.questions || [];

  const [selectedAnswers, setSelectedAnswers] = useState(
    () => quiz?.selectedAnswers || Array(questions.length || 10).fill(-1)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const currentQuestion = questions[currentIndex];
  const answeredCount = selectedAnswers.filter((a) => a !== -1).length;
  const unansweredCount = questions.length - answeredCount;
  const progressPct = questions.length
    ? Math.round((answeredCount / questions.length) * 100)
    : 0;

  const handleSelectOption = (optionIdx) => {
    if (submitting) return;
    const next = [...selectedAnswers];
    next[currentIndex] = optionIdx;
    setSelectedAnswers(next);

    axios
      .post(
        `${ServerUrl}/api/unified-interview/${session._id}/quiz/save-draft`,
        { selectedAnswers: next },
        { withCredentials: true }
      )
      .catch(() => {});
  };

  const handleSubmitQuiz = async () => {
    if (submitting) return;
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await axios.post(
        `${ServerUrl}/api/unified-interview/${session._id}/quiz/submit`,
        { selectedAnswers },
        { withCredentials: true }
      );
      if (res.data?.session) {
        onSessionUpdated(res.data.session);
      }
    } catch (err) {
      if (err.response?.data?.session) {
        onSessionUpdated(err.response.data.session);
        return;
      }
      setErrorMsg(
        err.response?.data?.message ||
          "Could not submit quiz and generate final report. Please try again."
      );
      setSubmitting(false);
    }
  };

  if (submitting) {
    return (
      <div className="saas-card rounded-2xl p-10 sm:p-14 text-center space-y-4">
        <div className="mx-auto h-11 w-11 rounded-full border-4 border-indigo-200 border-t-indigo-600 dark:border-indigo-500/25 dark:border-t-indigo-400 animate-spin" />
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50">
          Generating your consolidated AI interview report...
        </h2>
        <p className="mx-auto max-w-md text-sm text-slate-600 dark:text-slate-300">
          Combining your Verbal Interview (30%), DSA Coding execution results (40%), and {session.targetRole} Technical Quiz (30%) into one personalized report.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Progress & Question Navigator */}
      <div className="saas-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
              Stage 4 · {session.targetRole} Technical Knowledge Quiz
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              10 role-specific multiple-choice questions · Deterministic grading on submission
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono-tabular">
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">
              {answeredCount}/{questions.length} answered
            </span>
            {unansweredCount > 0 && (
              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                {unansweredCount} remaining
              </span>
            )}
          </div>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#1E293B]">
          <div
            className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Question Jump Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = selectedAnswers[idx] !== -1;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-8 w-8 rounded-lg font-mono-tabular text-xs font-semibold transition-all border ${
                  isCurrent
                    ? "border-[#111827] bg-[#111827] text-white dark:border-indigo-400 dark:bg-indigo-500 dark:text-white"
                    : isAnswered
                    ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/35 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 dark:border-[#293548] dark:bg-[#0F172A] dark:text-slate-400 dark:hover:border-slate-500"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      {currentQuestion && (
        <div className="saas-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-indigo-200/80 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                {currentQuestion.topic}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 dark:border-[#293548] dark:bg-[#1E293B] px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                {currentQuestion.difficulty}
              </span>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-slate-400 dark:text-slate-500">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <h3 className="font-display text-lg sm:text-xl font-bold leading-snug text-slate-950 dark:text-slate-50">
            {currentQuestion.statement}
          </h3>

          <div className="space-y-2.5">
            {(currentQuestion.options || []).map((option, optIdx) => {
              const selected = selectedAnswers[currentIndex] === optIdx;
              const letter = String.fromCharCode(65 + optIdx);
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left text-sm transition-all ${
                    selected
                      ? "border-indigo-600 bg-indigo-50/70 text-slate-950 shadow-2xs dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-slate-50"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50/70 dark:border-[#293548] dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:bg-[#1E293B]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-tabular text-xs font-bold ${
                      selected
                        ? "bg-indigo-600 dark:bg-indigo-500 text-white"
                        : "bg-slate-100 text-slate-600 dark:bg-[#1E293B] dark:text-slate-300"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1 leading-6">{option}</span>
                  {selected && (
                    <BsCheckCircleFill size={16} className="mt-1 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  )}
                </button>
              );
            })}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
            >
              {errorMsg}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-[#293548] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-40"
            >
              <BsArrowLeft size={14} />
              Previous
            </button>

            <div className="flex items-center gap-2.5 justify-end">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                  }
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold"
                >
                  Next Question
                  <BsArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="btn-accent inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  Submit Quiz & Generate Report
                  <BsArrowRight size={14} />
                </button>
              )}
            </div>
          </div>

          {unansweredCount > 0 && currentIndex === questions.length - 1 && (
            <p className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 justify-end">
              <BsExclamationCircle size={13} />
              {unansweredCount} question(s) are still unanswered (they will be counted as unanswered).
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default Stage4TechnicalQuiz;
