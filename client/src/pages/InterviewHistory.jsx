import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "motion/react";
import {
  BsArrowLeft,
  BsArrowRight,
  BsArrowUpRight,
  BsFileEarmarkText,
  BsPlayCircle,
  BsPlus,
  BsSearch,
} from "react-icons/bs";
import { ServerUrl } from "../App.jsx";
import AppLayout from "../components/AppLayout.jsx";

const STATUS_TABS = [
  { id: "all", label: "All Interviews" },
  { id: "completed", label: "Completed" },
  { id: "in_progress", label: "In Progress" },
  { id: "failed", label: "Failed / Abandoned" },
];

const STATUS_LABELS = {
  completed: {
    text: "Completed",
    cls: "text-green-700 bg-green-50 border-green-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30",
  },
  failed: {
    text: "Failed (Refunded)",
    cls: "text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-500/15 dark:border-red-500/30",
  },
  abandoned: {
    text: "Abandoned",
    cls: "text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700",
  },
};

function InterviewHistory() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    const fetchHistory = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await axios.get(`${ServerUrl}/api/unified-interview/history`, {
          params: {
            page,
            limit: 8,
            status: statusFilter,
            search: debouncedSearch,
          },
          withCredentials: true,
        });
        if (!cancelled) {
          setItems(Array.isArray(res.data?.items) ? res.data.items : []);
          if (res.data?.pagination) {
            setPagination(res.data.pagination);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err.response?.status === 401
              ? "Sign in to view your unified interview history and saved reports."
              : "Unable to load interview history right now."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHistory();
    return () => {
      cancelled = true;
    };
  }, [page, statusFilter, debouncedSearch]);

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  return (
    <AppLayout title="Interview History">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-7">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl">
              Interview History
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Every unified interview session appears as one consolidated record with all three stage scores and its stored AI report.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/interview")}
            className="btn-accent inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <BsPlus size={18} />
            Start New Interview
          </button>
        </div>

        {/* Filter & Search Bar */}
        {!errorMsg && (
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 w-fit dark:bg-slate-800/80">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleStatusChange(tab.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    statusFilter === tab.id
                      ? "bg-white text-slate-950 shadow-2xs dark:bg-slate-900 dark:text-slate-50"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:max-w-xs">
              <BsSearch
                size={13}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by role or resume..."
                aria-label="Search unified interviews"
                className="saas-input w-full rounded-xl py-2 pl-9 pr-3.5 text-xs sm:text-sm"
              />
            </div>
          </div>
        )}

        {/* List / Empty / Error */}
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="saas-card rounded-2xl p-6 space-y-3">
                <div className="saas-skeleton h-5 w-64 rounded" />
                <div className="saas-skeleton h-4 w-96 rounded" />
                <div className="saas-skeleton h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          <div className="saas-card rounded-2xl p-10 text-center space-y-4">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{errorMsg}</p>
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Sign in
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="saas-card rounded-2xl p-12 text-center space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
              No unified interview records found
            </h2>
            <p className="mx-auto max-w-md text-sm text-slate-600 dark:text-slate-400">
              {statusFilter === "all" && !debouncedSearch
                ? "Start your first unified technical interview to generate a consolidated Verbal + DSA + Technical Quiz performance report."
                : "Try adjusting your status filter or search query."}
            </p>
            <button
              type="button"
              onClick={() => navigate("/interview")}
              className="btn-accent inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Start New Interview
              <BsArrowRight size={14} />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((rec, idx) => {
              const isCompleted = rec.status === "completed";
              const isFailed = rec.status === "failed";
              const isAbandoned = rec.status === "abandoned";
              const isInProgress = !isCompleted && !isFailed && !isAbandoned;
              const badge = STATUS_LABELS[rec.status] || {
                text: `In Progress (${(rec.currentStage || "").replace(/_/g, " ")})`,
                cls: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30",
              };

              return (
                <motion.article
                  key={rec._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.2) }}
                  className="saas-card saas-card-interactive rounded-2xl p-6 space-y-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono-tabular text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          Interview #{String(rec.sessionNumber || 1).padStart(3, "0")}
                        </span>
                        <span
                          className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badge.cls}`}
                        >
                          {badge.text}
                        </span>
                        {rec.readinessLevel && isCompleted && (
                          <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                            {rec.readinessLevel}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-2 font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                        {rec.targetRole}
                      </h2>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          Date: {new Date(rec.startedAt || rec.createdAt).toLocaleDateString()}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <BsFileEarmarkText size={12} />
                          {rec.resumeFilename}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          Credits Used: {rec.refunded ? "0 (Refunded)" : rec.creditsDeducted}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {isCompleted ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/interview/${rec._id}`)}
                          className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap"
                        >
                          View Full Report
                          <BsArrowUpRight size={13} />
                        </button>
                      ) : isInProgress ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/interview/${rec._id}`)}
                          className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap"
                        >
                          <BsPlayCircle size={14} />
                          Resume Interview
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {/* Unified Score Breakdown Strip */}
                  {!isFailed && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 font-mono-tabular">
                      <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/40 px-3.5 py-2.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                        <p className="text-[11px] font-sans font-medium text-indigo-700 dark:text-indigo-300">
                          Overall Score
                        </p>
                        <p className="mt-0.5 text-lg font-bold text-indigo-700 dark:text-indigo-300">
                          {isCompleted ? `${rec.overallScore}/100` : "—"}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-800/60">
                        <p className="text-[11px] font-sans font-medium text-slate-500 dark:text-slate-400">
                          Verbal Interview
                        </p>
                        <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                          {rec.verbalScore}/100
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-800/60">
                        <p className="text-[11px] font-sans font-medium text-slate-500 dark:text-slate-400">
                          DSA Coding
                        </p>
                        <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                          {rec.dsaScore}/100
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-800/60">
                        <p className="text-[11px] font-sans font-medium text-slate-500 dark:text-slate-400">
                          Technical Quiz
                        </p>
                        <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                          {rec.quizScore}/100
                        </p>
                      </div>
                    </div>
                  )}
                </motion.article>
              );
            })}

            {/* Pagination Footer */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:opacity-40"
                  >
                    <BsArrowLeft size={12} />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:opacity-40"
                  >
                    Next
                    <BsArrowRight size={12} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default InterviewHistory;