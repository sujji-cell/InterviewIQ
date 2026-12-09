import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BsArrowRight,
  BsArrowUpRight,
  BsCheckCircleFill,
  BsCodeSlash,
  BsExclamationTriangle,
  BsFileEarmarkText,
  BsListCheck,
  BsArrowRepeat,
} from "react-icons/bs";
import AppLayout from "../components/AppLayout.jsx";
import AuthModel from "../components/AuthModel.jsx";
import { ServerUrl } from "../App.jsx";

function getReadinessTone(level) {
  if (level === "Interview Ready") return "text-green-600";
  if (level === "Intermediate") return "text-blue-600";
  if (level === "Developing") return "text-amber-600";
  return "text-slate-700";
}

function getPriorityTone(priority) {
  if (priority === "Priority 1") return "text-red-600";
  if (priority === "Priority 2") return "text-amber-600";
  return "text-indigo-600";
}

function PerformanceReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const [showAuth, setShowAuth] = useState(false);
  const [summary, setSummary] = useState(null);
  const [reports, setReports] = useState([]);
  const [activeReport, setActiveReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadReportData = async () => {
      if (!userData) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMsg("");
      try {
        const [summaryRes, reportsRes] = await Promise.all([
          axios.get(`${ServerUrl}/api/assessment/summary`, { withCredentials: true }),
          axios.get(`${ServerUrl}/api/assessment/reports`, { withCredentials: true }),
        ]);
        const sumData = summaryRes.data;
        const reportList = Array.isArray(reportsRes.data) ? reportsRes.data : [];
        if (cancelled) return;
        setSummary(sumData);
        setReports(reportList);

        if (id) {
          const matched = reportList.find((r) => String(r._id) === String(id));
          if (matched) {
            setActiveReport(matched);
          } else {
            const singleRes = await axios.get(`${ServerUrl}/api/assessment/reports/${id}`, {
              withCredentials: true,
            });
            if (!cancelled) setActiveReport(singleRes.data);
          }
        } else {
          setActiveReport(reportList[0] || null);
        }
      } catch (err) {
        console.error("Failed to load performance summary:", err);
        if (!cancelled) {
          setErrorMsg(
            err.response?.data?.message || "Unable to load centralized performance report."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadReportData();
    return () => {
      cancelled = true;
    };
  }, [userData, id]);

  const handleGenerateReport = async () => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    setGenerating(true);
    setErrorMsg("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/assessment/generate-report`,
        { targetRole: summary?.targetRole || userData.targetRole || "" },
        { withCredentials: true }
      );
      const created = res.data;
      setActiveReport(created);
      setReports((prev) => [created, ...prev.filter((r) => String(r._id) !== String(created._id))]);
      const summaryRes = await axios.get(`${ServerUrl}/api/assessment/summary`, {
        withCredentials: true,
      });
      setSummary(summaryRes.data);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Could not generate centralized report right now."
      );
    } finally {
      setGenerating(false);
    }
  };

  const modules = useMemo(() => summary?.modules || {}, [summary?.modules]);
  const hasAnyCompleted = Boolean(
    modules.resumeInterview || modules.dsaCoding || modules.technicalQuiz
  );

  const displayedScores = useMemo(() => {
    if (activeReport) {
      return {
        resume: activeReport.resumeInterviewScore ?? 0,
        dsa: activeReport.dsaScore ?? 0,
        quiz: activeReport.quizScore ?? 0,
        overall: activeReport.overallScore ?? 0,
        completionCount: activeReport.completionCount ?? 0,
        readinessLevel: activeReport.readinessLevel || "Beginner",
        readinessReason: activeReport.readinessReason || "",
        targetRole: activeReport.targetRole || summary?.targetRole || "Software Engineer",
      };
    }
    return {
      resume: modules.resumeInterview?.scorePercent ?? 0,
      dsa: modules.dsaCoding?.scorePercent ?? 0,
      quiz: modules.technicalQuiz?.scorePercent ?? 0,
      overall: summary?.readiness?.overallScore ?? 0,
      completionCount: summary?.readiness?.completionCount ?? 0,
      readinessLevel: summary?.readiness?.readinessLevel || "Beginner",
      readinessReason: summary?.readiness?.readinessReason || "",
      targetRole: summary?.targetRole || userData?.targetRole || "Software Engineer",
    };
  }, [activeReport, modules, summary, userData?.targetRole]);

  const chartData = useMemo(
    () => [
      { dimension: "Resume Interview", score: displayedScores.resume },
      { dimension: "DSA Coding", score: displayedScores.dsa },
      { dimension: "Technical Quiz", score: displayedScores.quiz },
    ],
    [displayedScores]
  );

  if (!userData) {
    return (
      <AppLayout title="Centralized Performance Report">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="saas-card rounded-2xl p-10 space-y-4">
            <h1 className="font-display text-2xl font-bold text-slate-950">
              Centralized AI Performance Report
            </h1>
            <p className="text-sm text-slate-600">
              Sign in to combine your Resume Interview, DSA Coding Challenge, and Technical Knowledge Quiz results into a single readiness score and improvement roadmap.
            </p>
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="btn-primary rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Sign in to view report
            </button>
          </div>
        </div>
        {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Centralized Performance Report">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600">
              3-Dimension Technical Evaluation · {displayedScores.targetRole}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Centralized AI Performance Report
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Unified readiness benchmarking across Resume Interview, DSA Coding, and Technical Knowledge.
            </p>
          </div>

          <button
            type="button"
            disabled={generating || !hasAnyCompleted}
            onClick={handleGenerateReport}
            className="btn-accent inline-flex items-center gap-2 self-start sm:self-auto rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 whitespace-nowrap"
          >
            <BsArrowRepeat size={15} className={generating ? "animate-spin" : ""} />
            {generating
              ? "Synthesizing AI Report..."
              : activeReport
              ? "Refresh Centralized Report"
              : "Generate Centralized Report"}
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="saas-card rounded-2xl p-8 space-y-3">
              <div className="saas-skeleton h-6 w-64 rounded" />
              <div className="saas-skeleton h-4 w-96 rounded" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="saas-card rounded-2xl p-6 space-y-3">
                  <div className="saas-skeleton h-4 w-32 rounded" />
                  <div className="saas-skeleton h-8 w-20 rounded" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Overall Readiness Banner */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="saas-hero rounded-2xl overflow-hidden"
            >
              <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-xs font-medium text-slate-500">
                      Overall Readiness Level:
                    </span>
                    <span
                      className={`font-display text-xl sm:text-2xl font-bold ${getReadinessTone(
                        displayedScores.readinessLevel
                      )}`}
                    >
                      {displayedScores.readinessLevel}
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-slate-600 max-w-2xl">
                    {displayedScores.readinessReason ||
                      "Complete assessments across Resume Interview, DSA Coding, and Technical Quiz to unlock a calibrated readiness verdict."}
                  </p>
                  <p className="text-xs text-slate-500 font-mono-tabular">
                    Readiness formula: 35% Resume Interview · 35% DSA Coding · 30% Technical Quiz
                    {activeReport?.createdAt
                      ? ` · Snapshot generated ${new Date(activeReport.createdAt).toLocaleString()}`
                      : ""}
                  </p>
                </div>

                <div className="lg:col-span-4 flex items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-6">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Overall Score</p>
                    <p className="mt-1 font-mono-tabular text-4xl font-bold text-slate-950">
                      {displayedScores.overall}
                      <span className="text-base font-normal text-slate-400">%</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-slate-500">Assessments</p>
                    <p className="mt-1 font-mono-tabular text-2xl font-bold text-indigo-700">
                      {displayedScores.completionCount}
                      <span className="text-sm font-normal text-slate-400">/3</span>
                    </p>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* 3 Module Score Cards */}
            <section className="grid gap-4 md:grid-cols-3">
              {/* Module 1: Resume Interview */}
              <div className="saas-card rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70">
                      <BsFileEarmarkText size={17} />
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        modules.resumeInterview ? "text-green-600" : "text-slate-400"
                      }`}
                    >
                      {modules.resumeInterview ? "Completed" : "Not attempted"}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-base font-semibold text-slate-950">
                    Resume-Based Interview
                  </h2>
                  <p className="mt-1 font-mono-tabular text-3xl font-bold text-slate-950">
                    {modules.resumeInterview ? `${displayedScores.resume}%` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {modules.resumeInterview
                      ? `${modules.resumeInterview.scoreOutOf10.toFixed(1)}/10 · ${modules.resumeInterview.role || "Technical"}`
                      : "Upload your resume and complete an AI voice/text interview."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      modules.resumeInterview
                        ? `/report/${modules.resumeInterview.id}`
                        : "/interview"
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {modules.resumeInterview ? "View interview report" : "Start Resume Interview"}
                  <BsArrowUpRight size={13} />
                </button>
              </div>

              {/* Module 2: DSA Coding */}
              <div className="saas-card rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
                      <BsCodeSlash size={17} />
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        modules.dsaCoding ? "text-green-600" : "text-slate-400"
                      }`}
                    >
                      {modules.dsaCoding ? "Completed" : "Not attempted"}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-base font-semibold text-slate-950">
                    DSA Coding Challenge
                  </h2>
                  <p className="mt-1 font-mono-tabular text-3xl font-bold text-slate-950">
                    {modules.dsaCoding ? `${displayedScores.dsa}%` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {modules.dsaCoding
                      ? `${modules.dsaCoding.testCasesPassed}/${modules.dsaCoding.totalTestCases} test cases · ${(modules.dsaCoding.topics || []).join(", ")}`
                      : "Solve 3 distinct DSA problems (Easy to Medium) in Monaco Editor."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(modules.dsaCoding ? `/dsa/${modules.dsaCoding.id}` : "/dsa")
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {modules.dsaCoding ? "Review DSA evaluation" : "Start DSA Challenge"}
                  <BsArrowUpRight size={13} />
                </button>
              </div>

              {/* Module 3: Technical Quiz */}
              <div className="saas-card rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70">
                      <BsListCheck size={17} />
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        modules.technicalQuiz ? "text-green-600" : "text-slate-400"
                      }`}
                    >
                      {modules.technicalQuiz ? "Completed" : "Not attempted"}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-base font-semibold text-slate-950">
                    Technical Knowledge Quiz
                  </h2>
                  <p className="mt-1 font-mono-tabular text-3xl font-bold text-slate-950">
                    {modules.technicalQuiz ? `${displayedScores.quiz}%` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {modules.technicalQuiz
                      ? `${modules.technicalQuiz.score}/${modules.technicalQuiz.totalQuestions} correct · ${modules.technicalQuiz.targetRole}`
                      : "Take 10 role-based technical MCQs with topic accuracy breakdown."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      modules.technicalQuiz ? `/quiz/${modules.technicalQuiz.id}` : "/quiz"
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {modules.technicalQuiz ? "Review quiz breakdown" : "Start Technical Quiz"}
                  <BsArrowUpRight size={13} />
                </button>
              </div>
            </section>

            {/* Charts: Radar + Bar Comparison */}
            <section className="grid gap-6 lg:grid-cols-12">
              <div className="saas-card rounded-2xl p-6 lg:col-span-6 space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-950">
                    Skill Dimension Profile
                  </h2>
                  <p className="text-xs text-slate-500">
                    Visual balance across interview communication, algorithms, and role knowledge.
                  </p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={chartData} outerRadius="74%">
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis
                        dataKey="dimension"
                        tick={{ fontSize: 11, fill: "#334155", fontWeight: 600 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                      />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#6366f1"
                        fill="#6366f1"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                      <Tooltip formatter={(val) => [`${val}%`, "Score"]} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="saas-card rounded-2xl p-6 lg:col-span-6 space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-950">
                    Module Score Comparison
                  </h2>
                  <p className="text-xs text-slate-500">
                    Normalized 0–100% performance across all three evaluation tracks.
                  </p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis
                        dataKey="dimension"
                        tick={{ fontSize: 11, fill: "#334155" }}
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
                      <Tooltip formatter={(val) => [`${val}%`, "Score"]} />
                      <Bar dataKey="score" fill="#111827" radius={[8, 8, 0, 0]} maxBarSize={54} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* AI Insights & Personalized Improvement Roadmap */}
            {activeReport ? (
              <>
                <section className="grid gap-4 md:grid-cols-3">
                  <div className="saas-card rounded-2xl p-5 space-y-2">
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Resume Interview Insight
                    </h3>
                    <p className="text-sm leading-6 text-slate-700">
                      {activeReport.moduleInsights?.resume ||
                        "Complete a Resume-Based Interview to include project and communication feedback."}
                    </p>
                  </div>
                  <div className="saas-card rounded-2xl p-5 space-y-2">
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      DSA Coding Insight
                    </h3>
                    <p className="text-sm leading-6 text-slate-700">
                      {activeReport.moduleInsights?.dsa ||
                        "Complete the DSA Coding Challenge to include algorithmic complexity analysis."}
                    </p>
                  </div>
                  <div className="saas-card rounded-2xl p-5 space-y-2">
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Technical Knowledge Insight
                    </h3>
                    <p className="text-sm leading-6 text-slate-700">
                      {activeReport.moduleInsights?.quiz ||
                        "Complete the Technical Knowledge Quiz to include domain mastery insights."}
                    </p>
                  </div>
                </section>

                {/* Strengths & Weaknesses */}
                <section className="grid gap-6 md:grid-cols-2">
                  <div className="saas-card rounded-2xl p-6 space-y-3">
                    <h2 className="font-display text-base font-semibold text-green-700">
                      Key Strengths
                    </h2>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {(activeReport.strengths || []).map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <BsCheckCircleFill size={14} className="mt-1 shrink-0 text-green-600" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="saas-card rounded-2xl p-6 space-y-3">
                    <h2 className="font-display text-base font-semibold text-red-700">
                      Priority Gaps & Weaknesses
                    </h2>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {(activeReport.weaknesses || []).map((w, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <BsExclamationTriangle size={14} className="mt-1 shrink-0 text-amber-600" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* Personalized Improvement Roadmap */}
                <section className="saas-card rounded-2xl p-6 sm:p-7 space-y-5">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-950">
                      Personalized Improvement Roadmap
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Prioritized action plan synthesized from your assessment scores and topic gaps.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {(activeReport.improvementRoadmap || []).map((step, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className={`font-semibold ${getPriorityTone(step.priority)}`}>
                              {step.priority || `Priority ${idx + 1}`}
                            </span>
                            <span className="font-medium text-slate-500">{step.area}</span>
                          </div>
                          <h3 className="mt-2 font-display text-sm font-bold text-slate-950">
                            {step.title}
                          </h3>
                          <p className="mt-2 text-xs leading-5 text-slate-600">{step.action}</p>
                        </div>

                        {Array.isArray(step.topics) && step.topics.length > 0 && (
                          <div className="border-t border-slate-200/70 pt-3">
                            <p className="text-[11px] font-medium text-slate-500">
                              Focus topics:{" "}
                              <span className="font-semibold text-slate-800">
                                {step.topics.join(" · ")}
                              </span>
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <section className="saas-card rounded-2xl p-8 text-center space-y-4">
                <h2 className="font-display text-lg font-semibold text-slate-950">
                  {hasAnyCompleted
                    ? "Ready to synthesize your Centralized AI Report"
                    : "Complete at least one assessment to generate your report"}
                </h2>
                <p className="mx-auto max-w-lg text-sm text-slate-600">
                  {hasAnyCompleted
                    ? "Click Generate Centralized Report above to combine your completed module scores into a saved AI readiness analysis and personalized improvement roadmap."
                    : "Start with any of the three assessment modules — Resume Interview, DSA Coding Challenge, or Technical Knowledge Quiz."}
                </p>
                {hasAnyCompleted ? (
                  <button
                    type="button"
                    disabled={generating}
                    onClick={handleGenerateReport}
                    className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                  >
                    {generating ? "Generating..." : "Generate Centralized Report Now"}
                    <BsArrowRight size={15} />
                  </button>
                ) : (
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate("/interview")}
                      className="btn-primary rounded-xl px-4 py-2.5 text-xs font-semibold"
                    >
                      Resume Interview
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/dsa")}
                      className="btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold"
                    >
                      DSA Coding Challenge
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/quiz")}
                      className="btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold"
                    >
                      Technical Quiz
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* Historical Reports List */}
            {reports.length > 1 && (
              <section className="space-y-3">
                <h2 className="font-display text-base font-semibold text-slate-950">
                  Saved Performance Snapshots
                </h2>
                <div className="saas-card overflow-hidden rounded-2xl divide-y divide-slate-100">
                  {reports.map((rep) => {
                    const isSelected = activeReport && String(activeReport._id) === String(rep._id);
                    return (
                      <button
                        key={rep._id}
                        type="button"
                        onClick={() => setActiveReport(rep)}
                        className={`flex w-full flex-col gap-2 px-5 py-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                          isSelected ? "bg-indigo-50/70" : "hover:bg-slate-50/90"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {rep.targetRole} · {rep.readinessLevel}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(rep.createdAt).toLocaleString()} · {rep.completionCount}/3 modules
                          </p>
                        </div>
                        <div className="flex items-center gap-4 font-mono-tabular text-xs">
                          <span className="text-slate-600">Resume {rep.resumeInterviewScore}%</span>
                          <span className="text-slate-600">DSA {rep.dsaScore}%</span>
                          <span className="text-slate-600">Quiz {rep.quizScore}%</span>
                          <span className="font-bold text-indigo-700 text-sm">
                            {rep.overallScore}%
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </AppLayout>
  );
}

export default PerformanceReport;
