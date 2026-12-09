import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { motion } from "motion/react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  BsArrowLeft,
  BsArrowRepeat,
  BsCheckCircleFill,
  BsDownload,
  BsExclamationTriangle,
  BsXCircleFill,
} from "react-icons/bs";
import { ServerUrl } from "../../App.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";

const READINESS_BADGE = {
  "Interview Ready":
    "border-green-200 bg-green-50 text-green-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  Intermediate:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  Developing:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  Beginner:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300",
};

const REPORT_TABS = [
  { id: "overview", label: "Executive Insights & Roadmap" },
  { id: "verbal", label: "Verbal Interview" },
  { id: "dsa", label: "DSA Coding" },
  { id: "quiz", label: "Technical Quiz" },
];

function Stage5FinalReport({ session, onSessionUpdated }) {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState("overview");
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");

  const report = session?.finalReport;

  const chartPalette = isDark
    ? {
        grid: "#293548",
        tick: "#cbd5e1",
        subTick: "#94a3b8",
        radarStroke: "#818cf8",
        radarFill: "#818cf8",
        barFill: "#818cf8",
        cursorFill: "rgba(129, 140, 248, 0.1)",
        tooltipBg: "#151f32",
        tooltipBorder: "#293548",
        tooltipText: "#f8fafc",
      }
    : {
        grid: "#e2e8f0",
        tick: "#475569",
        subTick: "#64748b",
        radarStroke: "#4f46e5",
        radarFill: "#6366f1",
        barFill: "#111827",
        cursorFill: "rgba(99, 102, 241, 0.08)",
        tooltipBg: "#ffffff",
        tooltipBorder: "#e2e8f0",
        tooltipText: "#0f172a",
      };

  const handleRetryReport = async () => {
    setRetrying(true);
    setRetryError("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/unified-interview/${session._id}/report/retry`,
        {},
        { withCredentials: true }
      );
      if (res.data?.session) {
        onSessionUpdated(res.data.session);
      }
    } catch (err) {
      setRetryError(
        err.response?.data?.message || "Report generation failed again. Please try shortly."
      );
    } finally {
      setRetrying(false);
    }
  };

  if (!report || (!report.generatedAt && report.generationError)) {
    return (
      <div className="saas-card rounded-2xl p-10 text-center space-y-4">
        <BsExclamationTriangle size={28} className="mx-auto text-amber-600 dark:text-amber-400" />
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50">
          Final report generation needs a retry
        </h2>
        <p className="mx-auto max-w-md text-sm text-slate-600 dark:text-slate-400">
          {report?.generationError ||
            "Your interview scores are safely saved. Click retry to synthesize your consolidated AI report at no extra credit cost."}
        </p>
        {retryError && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">{retryError}</p>
        )}
        <button
          type="button"
          onClick={handleRetryReport}
          disabled={retrying}
          className="btn-accent inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          <BsArrowRepeat size={15} />
          {retrying ? "Generating report..." : "Retry Report Generation (0 credits)"}
        </button>
      </div>
    );
  }

  const verbalQuestions = session?.verbalInterview?.questions || [];
  const dsaReviews = report.dsaReport?.questionReviews || [];
  const quiz = session?.technicalQuiz;
  const quizTopicData = report.quizReport?.topicBreakdown || [];
  const aiInsights = report.aiInsights || {};
  const roadmap = report.improvementRoadmap || [];

  const radarData = [
    { dimension: "Verbal (30%)", score: report.verbalScore ?? 0 },
    { dimension: "DSA Coding (40%)", score: report.dsaScore ?? 0 },
    { dimension: "Tech Quiz (30%)", score: report.quizScore ?? 0 },
    {
      dimension: "Communication",
      score: Math.round((report.verbalReport?.communication || 0) * 10),
    },
    {
      dimension: "Accuracy",
      score: Math.round((report.verbalReport?.correctness || 0) * 10),
    },
  ];

  const stageBarData = [
    { name: "Verbal (30%)", score: report.verbalScore ?? 0 },
    { name: "DSA (40%)", score: report.dsaScore ?? 0 },
    { name: "Quiz (30%)", score: report.quizScore ?? 0 },
    { name: "Overall", score: report.overallScore ?? 0 },
  ];

  const downloadPdfReport = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 18;
    const contentWidth = pageWidth - margin * 2;
    let y = 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(79, 70, 229);
    doc.text("InterviewIQ · Unified Technical Interview Report", margin, y);

    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Interview #${String(session.sessionNumber || 1).padStart(3, "0")} · ${session.targetRole} · ${new Date(
        session.completedAt || session.createdAt
      ).toLocaleDateString()}`,
      margin,
      y
    );

    y += 8;
    doc.setFillColor(238, 242, 255);
    doc.roundedRect(margin, y, contentWidth, 24, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Overall Score: ${report.overallScore}/100  (${report.readinessLevel})`,
      margin + 6,
      y + 10
    );
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(
      `Verbal Interview (30%): ${report.verbalScore}/100   |   DSA Coding (40%): ${report.dsaScore}/100   |   Technical Quiz (30%): ${report.quizScore}/100`,
      margin + 6,
      y + 18
    );

    y += 32;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Readiness Rationale", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    const reasonLines = doc.splitTextToSize(report.readinessReason || "", contentWidth);
    doc.text(reasonLines, margin, y);
    y += reasonLines.length * 4.5 + 6;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Priority", "Focus Area", "Actionable Recommendation"]],
      body: roadmap.map((item) => [
        `P${item.priority}`,
        item.area,
        `${item.title} — ${item.action}`,
      ]),
      styles: { fontSize: 8.5, cellPadding: 3.5 },
      headStyles: { fillColor: [17, 24, 39], textColor: 255 },
    });

    const afterRoadmapY = (doc.lastAutoTable?.finalY || y) + 10;
    autoTable(doc, {
      startY: afterRoadmapY,
      margin: { left: margin, right: margin },
      head: [["DSA Problem", "Difficulty", "Language", "Tests Passed", "Status"]],
      body: dsaReviews.map((r) => [
        r.title,
        r.difficulty,
        String(r.language || "").toUpperCase(),
        `${r.testCasesPassed}/${r.totalTestCases}`,
        r.executionStatus,
      ]),
      styles: { fontSize: 8.5, cellPadding: 3.5 },
      headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    });

    doc.save(
      `InterviewIQ_Report_${String(session.sessionNumber || 1).padStart(3, "0")}.pdf`
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Top Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate("/history")}
            aria-label="Back to Interview History"
            className="btn-secondary mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <BsArrowLeft size={15} />
          </button>
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Interview #{String(session.sessionNumber || 1).padStart(3, "0")} ·{" "}
              {new Date(session.completedAt || session.createdAt).toLocaleDateString()} ·{" "}
              {session.creditsDeducted ?? 50} credits used
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl">
              {session.targetRole} — Consolidated Report
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/interview")}
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            <BsArrowRepeat size={14} />
            New Interview
          </button>
          <button
            type="button"
            onClick={downloadPdfReport}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            <BsDownload size={14} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Hero Overall Weighted Score Card */}
      <section className="saas-hero rounded-2xl overflow-hidden">
        <div className="p-6 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded-lg border px-3 py-1 text-xs font-bold ${
                  READINESS_BADGE[report.readinessLevel] ||
                  "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {report.readinessLevel}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Resume:{" "}
                <strong className="text-slate-800 dark:text-slate-200">
                  {session.resumeFile?.originalName || "Resume.pdf"}
                </strong>
              </span>
            </div>

            <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
              {report.readinessReason}
            </p>
          </div>

          <div className="flex items-baseline gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-5 shrink-0 shadow-2xs dark:border-slate-700 dark:bg-slate-900/90">
            <span className="font-mono-tabular text-5xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
              {report.overallScore}
            </span>
            <span className="font-mono-tabular text-lg font-semibold text-slate-400 dark:text-slate-500">
              /100
            </span>
          </div>
        </div>

        {/* 3 Weighted Dimension KPIs */}
        <div className="grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 bg-slate-50/90 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="px-5 py-4">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Verbal Interview (30%)
            </p>
            <p className="mt-1 font-mono-tabular text-xl sm:text-2xl font-bold text-slate-950 dark:text-slate-50">
              {report.verbalScore}
              <span className="text-xs font-normal text-slate-400 dark:text-slate-500">/100</span>
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              DSA Coding (40%)
            </p>
            <p className="mt-1 font-mono-tabular text-xl sm:text-2xl font-bold text-slate-950 dark:text-slate-50">
              {report.dsaScore}
              <span className="text-xs font-normal text-slate-400 dark:text-slate-500">/100</span>
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Technical Quiz (30%)
            </p>
            <p className="mt-1 font-mono-tabular text-xl sm:text-2xl font-bold text-slate-950 dark:text-slate-50">
              {report.quizScore}
              <span className="text-xs font-normal text-slate-400 dark:text-slate-500">/100</span>
            </p>
          </div>
        </div>
      </section>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 w-fit dark:bg-slate-800/80">
        {REPORT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-white text-slate-950 shadow-2xs dark:bg-slate-900 dark:text-slate-50"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: EXECUTIVE INSIGHTS & IMPROVEMENT ROADMAP */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Charts Row */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="saas-card rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
                Multi-Dimension Competency Profile
              </h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke={chartPalette.grid} />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={{ fill: chartPalette.tick, fontSize: 11 }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={{ fill: chartPalette.subTick, fontSize: 10 }}
                    />
                    <Radar
                      dataKey="score"
                      stroke={chartPalette.radarStroke}
                      fill={chartPalette.radarFill}
                      fillOpacity={isDark ? 0.3 : 0.25}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="saas-card rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
                Weighted Stage Comparison
              </h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stageBarData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.grid} vertical={false} />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: chartPalette.tick, fontSize: 11 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: chartPalette.subTick, fontSize: 11 }}
                    />
                    <Tooltip
                      cursor={{ fill: chartPalette.cursorFill }}
                      contentStyle={{
                        backgroundColor: chartPalette.tooltipBg,
                        borderColor: chartPalette.tooltipBorder,
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: chartPalette.tooltipText,
                      }}
                      labelStyle={{ color: chartPalette.tooltipText, fontWeight: 600 }}
                      itemStyle={{ color: chartPalette.radarStroke }}
                    />
                    <Bar
                      dataKey="score"
                      fill={chartPalette.barFill}
                      radius={[8, 8, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 4 Pillar AI Insights */}
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { title: "Overall Technical Proficiency", text: aiInsights.overallTechnicalProficiency },
              { title: "Problem-Solving Ability", text: aiInsights.problemSolvingAbility },
              { title: "Programming Knowledge", text: aiInsights.programmingKnowledge },
              { title: "Communication Skills", text: aiInsights.communicationSkills },
            ].map((item) => (
              <div key={item.title} className="saas-card rounded-2xl p-5">
                <h3 className="font-display text-sm font-bold text-slate-950 dark:text-slate-50">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          {/* Strengths, Weaknesses & Areas for Improvement */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="saas-card rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-green-700 dark:text-emerald-400">
                Strengths
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-700 dark:text-slate-300 list-disc list-inside">
                {(aiInsights.strengths || []).map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="saas-card rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-red-700 dark:text-red-400">
                Weaknesses
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-700 dark:text-slate-300 list-disc list-inside">
                {(aiInsights.weaknesses || []).map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
            <div className="saas-card rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-indigo-700 dark:text-indigo-400">
                Areas Requiring Improvement
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-700 dark:text-slate-300 list-disc list-inside">
                {(aiInsights.areasRequiringImprovement || []).map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Prioritized Improvement Roadmap */}
          <div className="saas-card rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                Personalized Improvement Roadmap
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Prioritized directly from observed gaps across your verbal, DSA, and quiz performance.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {roadmap.map((step) => (
                <div
                  key={step.priority}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5 dark:border-slate-700/80 dark:bg-slate-800/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-600 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-white dark:bg-indigo-500">
                      Priority {step.priority}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                      {step.area}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-950 dark:text-slate-100">
                    {step.title}
                  </h3>
                  <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                    {step.action}
                  </p>
                  {step.recommendedTopics?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {step.recommendedTopics.map((t, i) => (
                        <span
                          key={i}
                          className="rounded-md border border-indigo-200/70 bg-white px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VERBAL INTERVIEW REPORT */}
      {activeTab === "verbal" && (
        <div className="space-y-5">
          <div className="saas-card rounded-2xl p-6 grid gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Verbal Score</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {report.verbalReport?.score ?? 0}/100
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Confidence</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                {report.verbalReport?.confidence ?? 0}/10
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Communication</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                {report.verbalReport?.communication ?? 0}/10
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Technical Accuracy</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                {report.verbalReport?.correctness ?? 0}/10
              </p>
            </div>
          </div>

          <div className="saas-card rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {verbalQuestions.map((q, idx) => (
              <div key={idx} className="p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-tabular text-xs text-slate-400 dark:text-slate-500">
                      Question {idx + 1} · <span className="capitalize">{q.difficulty}</span>
                    </p>
                    <h3 className="mt-1 text-sm sm:text-base font-bold text-slate-950 dark:text-slate-50">
                      {q.question}
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-sm font-bold text-indigo-700 dark:text-indigo-400 shrink-0">
                    {q.score ?? 0}/10
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs leading-5 text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300">
                  <p className="font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Your answer
                  </p>
                  <p>{q.answer?.trim() || "(No answer submitted)"}</p>
                </div>

                <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/50 p-3.5 text-xs leading-5 text-slate-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-slate-200">
                  <p className="font-semibold text-indigo-800 dark:text-indigo-300 mb-1">
                    Interviewer feedback
                  </p>
                  <p>{q.feedback || "Evaluated."}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DSA CODING REPORT */}
      {activeTab === "dsa" && (
        <div className="space-y-5">
          <div className="saas-card rounded-2xl p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
                Sandboxed Execution Summary ({String(report.dsaReport?.language || "").toUpperCase()})
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {report.dsaReport?.summary}
              </p>
            </div>
            <div className="font-mono-tabular text-right shrink-0">
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {report.dsaReport?.score ?? 0}/100
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {report.dsaReport?.testCasesPassed ?? 0}/{report.dsaReport?.totalTestCases ?? 12} test cases passed
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {dsaReviews.map((rev, idx) => (
              <div key={rev.questionSlug || idx} className="saas-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {rev.difficulty}
                      </span>
                      <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                        {rev.topic}
                      </span>
                      <span className="font-mono-tabular text-[11px] uppercase text-slate-500 dark:text-slate-400">
                        {rev.language}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-950 dark:text-slate-50">
                      {idx + 1}. {rev.title}
                    </h3>
                  </div>

                  <div className="text-right font-mono-tabular text-xs">
                    <p
                      className={`font-bold ${
                        rev.testCasesPassed === rev.totalTestCases
                          ? "text-green-600 dark:text-emerald-400"
                          : rev.testCasesPassed > 0
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {rev.testCasesPassed}/{rev.totalTestCases} passed · {rev.executionStatus}
                    </p>
                    {rev.executionTime > 0 && (
                      <p className="text-slate-400 dark:text-slate-500 mt-0.5">
                        Time: {rev.executionTime} ms
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-700/80 dark:bg-slate-800/60">
                    <p className="text-slate-400 dark:text-slate-400 font-semibold">Approach</p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {rev.approachQuality}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-700/80 dark:bg-slate-800/60">
                    <p className="text-slate-400 dark:text-slate-400 font-semibold">
                      Time Complexity
                    </p>
                    <p className="mt-1 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {rev.timeComplexity}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-700/80 dark:bg-slate-800/60">
                    <p className="text-slate-400 dark:text-slate-400 font-semibold">
                      Space Complexity
                    </p>
                    <p className="mt-1 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {rev.spaceComplexity}
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-6 text-slate-700 dark:text-slate-300">
                  {rev.feedback}
                </p>

                {rev.submittedCode && (
                  <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono-tabular text-xs text-slate-100 leading-5 max-h-60">
                    <code>{rev.submittedCode}</code>
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TECHNICAL QUIZ REPORT */}
      {activeTab === "quiz" && (
        <div className="space-y-5">
          <div className="saas-card rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Score</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {report.quizReport?.percentage ?? 0}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-950 dark:text-slate-50">
                {report.quizReport?.totalQuestions ?? 10}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Correct</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-green-600 dark:text-emerald-400">
                {report.quizReport?.correctAnswers ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Incorrect</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-red-600 dark:text-red-400">
                {report.quizReport?.incorrectAnswers ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Unanswered</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-amber-600 dark:text-amber-400">
                {report.quizReport?.unansweredQuestions ?? 0}
              </p>
            </div>
          </div>

          {quizTopicData.length > 0 && (
            <div className="saas-card rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
                Topic-Wise Accuracy
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {quizTopicData.map((t) => (
                  <div key={t.topic} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {t.topic}
                      </span>
                      <span className="font-mono-tabular font-semibold text-slate-600 dark:text-slate-400">
                        {t.correct}/{t.total} ({t.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          t.percentage >= 75
                            ? "bg-green-600 dark:bg-emerald-500"
                            : t.percentage >= 50
                            ? "bg-amber-500"
                            : "bg-red-600 dark:bg-red-500"
                        }`}
                        style={{ width: `${t.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {quiz?.questions?.length > 0 && (
            <div className="saas-card rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              {quiz.questions.map((q, idx) => {
                const chosen = quiz.selectedAnswers?.[idx] ?? -1;
                const isCorrect = chosen === q.correctOptionIndex;
                return (
                  <div key={idx} className="p-5 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-950 dark:text-slate-100">
                        {idx + 1}. {q.statement}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                          isCorrect
                            ? "text-green-600 dark:text-emerald-400"
                            : chosen === -1
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <BsCheckCircleFill size={12} /> Correct
                          </>
                        ) : chosen === -1 ? (
                          "Unanswered"
                        ) : (
                          <>
                            <BsXCircleFill size={12} /> Incorrect
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-slate-600 dark:text-slate-400">
                      Your answer:{" "}
                      <strong className="text-slate-900 dark:text-slate-100">
                        {chosen >= 0 ? q.options[chosen] : "Not answered"}
                      </strong>
                    </p>
                    {!isCorrect && typeof q.correctOptionIndex === "number" && (
                      <p className="text-green-700 dark:text-emerald-400">
                        Correct answer: <strong>{q.options[q.correctOptionIndex]}</strong>
                      </p>
                    )}
                    {q.explanation && (
                      <p className="text-slate-500 dark:text-slate-400 leading-5">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default Stage5FinalReport;
