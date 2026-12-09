import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BsArrowRight,
  BsArrowUpRight,
  BsBarChart,
  BsCodeSlash,
  BsCoin,
  BsFileEarmarkText,
  BsListCheck,
  BsMic,
  BsPlayCircle,
  BsShieldCheck,
} from "react-icons/bs";
import AppLayout from "../components/AppLayout.jsx";
import AuthModel from "../components/AuthModel.jsx";
import { ServerUrl } from "../App.jsx";

const UNIFIED_STAGES = [
  {
    step: "01",
    title: "Resume Analysis",
    desc: "Upload your PDF resume so AI extracts your skills, frameworks, tools, and project architecture.",
    icon: <BsFileEarmarkText size={18} />,
  },
  {
    step: "02",
    title: "Verbal Interview (30%)",
    desc: "Answer 5 tailored voice or text questions progressing from fundamentals to architecture trade-offs.",
    icon: <BsMic size={18} />,
  },
  {
    step: "03",
    title: "DSA Coding Challenge (40%)",
    desc: "Solve 3 problems (Easy → Medium) in Monaco IDE with sandboxed multi-language test execution.",
    icon: <BsCodeSlash size={18} />,
  },
  {
    step: "04",
    title: "Technical Quiz (30%)",
    desc: "Complete 10 role-specific multiple-choice questions graded deterministically by topic.",
    icon: <BsListCheck size={18} />,
  },
  {
    step: "05",
    title: "Consolidated AI Report",
    desc: "Receive one weighted readiness score, cross-stage insights, and a prioritized improvement roadmap.",
    icon: <BsBarChart size={18} />,
  },
];

const READINESS_STYLES = {
  "Interview Ready":
    "border-green-200 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/15 dark:text-green-300",
  Intermediate:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  Developing:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  Beginner:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300",
};

function Home() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [showAuth, setShowAuth] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userData) return;

    let cancelled = false;
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${ServerUrl}/api/unified-interview/dashboard`, {
          withCredentials: true,
        });
        if (!cancelled) {
          setDashboard(res.data || null);
        }
      } catch (err) {
        console.error("Failed to fetch unified dashboard:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchDashboard();
    return () => {
      cancelled = true;
    };
  }, [userData]);

  const handleProtectedNavigate = (path) => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    navigate(path);
  };

  const activeDashboard = userData ? dashboard : null;
  const firstName = userData?.name?.split(" ")[0];
  const availableCredits = userData?.credits ?? activeDashboard?.availableCredits ?? 0;
  const totalInterviews = activeDashboard?.totalInterviews ?? 0;
  const completedInterviews = activeDashboard?.completedInterviews ?? 0;
  const averageScore = activeDashboard?.averageScore ?? 0;
  const latestInterview = activeDashboard?.latestInterview || null;
  const activeSession = activeDashboard?.activeSession || null;
  const recentSessions = activeDashboard?.recentSessions || [];

  return (
    <AppLayout title="Overview">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
        {/* Active Incomplete Interview Resume Banner */}
        {activeSession && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="saas-card rounded-2xl border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/10 p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white">
                <BsPlayCircle size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-950 dark:text-slate-50">
                  Incomplete Interview #{String(activeSession.sessionNumber || 1).padStart(3, "0")} —{" "}
                  {activeSession.targetRole}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Currently at{" "}
                  <strong className="text-indigo-700 dark:text-indigo-300 capitalize">
                    {(activeSession.currentStage || "verbal_interview").replace(/_/g, " ")}
                  </strong>
                  . Continue right where you left off with 0 extra credits.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/interview/${activeSession._id}`)}
              className="btn-accent inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
            >
              Resume Interview
              <BsArrowRight size={14} />
            </button>
          </motion.div>
        )}

        {/* Hero / Unified Workspace Banner */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="saas-hero overflow-hidden rounded-2xl"
        >
          <div className="px-6 py-8 sm:px-10 sm:py-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
                {firstName
                  ? `Welcome back, ${firstName}`
                  : "Unified AI Technical Interview Platform"}
              </p>

              <h1 className="mt-2.5 text-balance font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-4xl lg:leading-[1.12]">
                One complete technical interview. One consolidated AI report.
              </h1>

              <p className="mt-3.5 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base sm:leading-7">
                Start one seamless 50-credit interview combining resume-grounded verbal questioning, 3 live DSA coding problems, and 10 role-based technical MCQs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleProtectedNavigate("/interview")}
                className="btn-accent group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap"
              >
                Start New Interview
                <BsArrowRight
                  size={16}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>

              <button
                type="button"
                onClick={() => handleProtectedNavigate("/history")}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap"
              >
                Interview History
              </button>
            </div>
          </div>

          {/* 4-Column Unified KPI Strip */}
          <div className="grid grid-cols-2 border-t border-slate-200 bg-slate-50/90 dark:border-[#293548] dark:bg-[#0F172A]/85 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-[#293548]">
            <div className="px-6 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Available Credits
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50 flex items-center gap-1.5">
                <BsCoin size={17} className="text-amber-500 dark:text-amber-400" />
                {availableCredits}
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Interviews
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                {loading ? "—" : totalInterviews}
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Completed Interviews
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                {loading ? "—" : completedInterviews}
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Average Interview Score
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {loading ? "—" : completedInterviews > 0 ? `${averageScore}/100` : "—"}
              </p>
            </div>
          </div>
        </motion.section>

        {/* Latest Interview Result Card */}
        {userData && latestInterview && (
          <section className="saas-card rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Latest Interview Result
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50">
                    Interview #{String(latestInterview.sessionNumber || 1).padStart(3, "0")} ·{" "}
                    {latestInterview.targetRole}
                  </h2>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                      READINESS_STYLES[latestInterview.readinessLevel] ||
                      "border-slate-200 bg-slate-50 text-slate-700 dark:border-[#293548] dark:bg-[#1E293B] dark:text-slate-300"
                    }`}
                  >
                    {latestInterview.readinessLevel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Completed {new Date(latestInterview.completedAt).toLocaleDateString()} ·{" "}
                  {latestInterview.creditsDeducted} credits used
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/interview/${latestInterview._id}`)}
                className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              >
                View Full Report
                <BsArrowUpRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 dark:border-[#293548] pt-5">
              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 dark:border-indigo-500/30 dark:bg-indigo-500/10 p-3.5">
                <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                  Overall Score
                </p>
                <p className="mt-1 font-mono-tabular text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                  {latestInterview.overallScore}
                  <span className="text-xs font-normal text-indigo-500 dark:text-indigo-400">/100</span>
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/75 p-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Verbal Interview (30%)
                </p>
                <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                  {latestInterview.verbalScore}
                  <span className="text-xs font-normal text-slate-400">/100</span>
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/75 p-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  DSA Coding (40%)
                </p>
                <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                  {latestInterview.dsaScore}
                  <span className="text-xs font-normal text-slate-400">/100</span>
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/75 p-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Technical Quiz (30%)
                </p>
                <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                  {latestInterview.quizScore}
                  <span className="text-xs font-normal text-slate-400">/100</span>
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Unified 5-Stage Pipeline Explanation */}
        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50 sm:text-2xl">
                Inside Your Unified Interview Session
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Verbal interviewing, DSA coding, and role-based MCQs run sequentially as one 50-credit evaluation.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <BsShieldCheck size={14} className="text-indigo-600 dark:text-indigo-400" />
              50 credits total · Auto-saved progress
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {UNIFIED_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="saas-card saas-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200/70 bg-indigo-50 text-indigo-600 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                      {stage.icon}
                    </span>
                    <span className="font-mono-tabular text-xs font-bold text-slate-400 dark:text-slate-500">
                      {stage.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-sm font-bold text-slate-950 dark:text-slate-50">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    {stage.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Unified Interviews Preview */}
        {userData && recentSessions.length > 0 && (
          <section className="space-y-4 pb-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                  Recent Interview Sessions
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Revisit completed reports or resume an incomplete interview.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/history")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 whitespace-nowrap"
              >
                View all history
                <BsArrowRight size={13} />
              </button>
            </div>

            <div className="saas-card rounded-2xl divide-y divide-slate-100 dark:divide-[#293548] overflow-hidden">
              {recentSessions.map((item) => {
                const isCompleted = item.status === "completed";
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => navigate(`/interview/${item._id}`)}
                    className="group flex w-full flex-col gap-3 px-6 py-4 text-left transition-colors hover:bg-slate-50/90 dark:hover:bg-[#1E293B]/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-slate-950 dark:text-slate-50 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors truncate">
                        Interview #{String(item.sessionNumber || 1).padStart(3, "0")} ·{" "}
                        {item.targetRole}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString()} · {item.resumeFilename} ·{" "}
                        {item.creditsDeducted} credits
                      </p>
                    </div>

                    <div className="flex items-center gap-5 shrink-0 font-mono-tabular text-xs">
                      {isCompleted ? (
                        <>
                          <span className="hidden md:inline text-slate-500 dark:text-slate-400">
                            V {item.verbalScore} · D {item.dsaScore} · Q {item.quizScore}
                          </span>
                          <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                            {item.overallScore}/100
                          </span>
                        </>
                      ) : (
                        <span className="font-semibold text-amber-600 dark:text-amber-400 capitalize">
                          {(item.currentStage || "in progress").replace(/_/g, " ")}
                        </span>
                      )}
                      <BsArrowUpRight
                        size={15}
                        className="text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </AppLayout>
  );
}

export default Home;
