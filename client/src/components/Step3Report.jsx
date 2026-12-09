import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Area,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FaArrowLeft } from "react-icons/fa";
import { BsDownload, BsArrowRepeat } from "react-icons/bs";
import { motion } from "motion/react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { useTheme } from "../context/ThemeContext.jsx";

function Step3Report({ report }) {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  if (!report) {
    return (
      <div className="saas-card rounded-2xl p-12 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Loading performance report...
        </p>
      </div>
    );
  }

  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report;

  const questionScoreData = questionWiseScore.map((item, index) => ({
    name: `Q${index + 1}`,
    score: Number(item.score) || 0,
  }));

  const skills = [
    { label: "Confidence", value: Number(confidence) || 0 },
    { label: "Communication", value: Number(communication) || 0 },
    { label: "Correctness", value: Number(correctness) || 0 },
  ];

  const numericScore = Number(finalScore) || 0;
  let performanceText = "Significant improvement required";
  let shortTagline = "Focus on structured thinking, clarity, and concise examples.";

  if (numericScore >= 8) {
    performanceText = "Ready for target interviews";
    shortTagline = "Strong clarity, accurate reasoning, and well-paced delivery.";
  } else if (numericScore >= 5) {
    performanceText = "Solid foundation with room to sharpen";
    shortTagline = "Tighten structure and reinforce answers with concrete outcomes.";
  }

  const percentage = Math.max(0, Math.min(100, (numericScore / 10) * 100));

  const downloadPDF = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;

    let currentY = 25;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(79, 70, 229);
    doc.text("AI Interview Performance Report", pageWidth / 2, currentY, {
      align: "center",
    });

    currentY += 5;
    doc.setDrawColor(79, 70, 229);
    doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);

    currentY += 15;

    doc.setFillColor(238, 242, 255);
    doc.roundedRect(margin, currentY, contentWidth, 20, 4, 4, "F");

    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Final Score: ${numericScore.toFixed(1)}/10`,
      pageWidth / 2,
      currentY + 12,
      { align: "center" }
    );

    currentY += 30;

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, currentY, contentWidth, 30, 4, 4, "F");

    doc.setFontSize(12);
    doc.text(`Confidence: ${confidence}/10`, margin + 10, currentY + 10);
    doc.text(`Communication: ${communication}/10`, margin + 10, currentY + 18);
    doc.text(`Correctness: ${correctness}/10`, margin + 10, currentY + 26);

    currentY += 45;

    let advice =
      "Significant improvement required. Focus on structured thinking, clarity, and confident delivery. Practice answering aloud regularly.";
    if (numericScore >= 8) {
      advice =
        "Excellent performance. Maintain confidence and structure. Continue refining clarity and supporting answers with strong real-world examples.";
    } else if (numericScore >= 5) {
      advice =
        "Good foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples.";
    }

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, currentY, contentWidth, 35, 4, 4);

    doc.setFont("helvetica", "bold");
    doc.text("Professional Advice", margin + 10, currentY + 10);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const splitAdvice = doc.splitTextToSize(advice, contentWidth - 20);
    doc.text(splitAdvice, margin + 10, currentY + 20);

    currentY += 50;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [["#", "Question", "Score", "Feedback"]],
      body: questionWiseScore.map((q, i) => [
        `${i + 1}`,
        q.question || "",
        `${q.score ?? 0}/10`,
        q.feedback || "",
      ]),
      styles: {
        fontSize: 9,
        cellPadding: 5,
        valign: "top",
      },
      headStyles: {
        fillColor: [17, 24, 39],
        textColor: 255,
        halign: "center",
      },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 55 },
        2: { cellWidth: 20, halign: "center" },
        3: { cellWidth: "auto" },
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    });

    doc.save("AI_Interview_Report.pdf");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Report Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={() => navigate("/history")}
            aria-label="Back to interview history"
            className="btn-secondary mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
          >
            <FaArrowLeft size={14} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl">
              Interview Performance Report
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Rubric breakdown across confidence, communication, and technical accuracy.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/interview")}
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            <BsArrowRepeat size={15} />
            New Session
          </button>
          <button
            type="button"
            onClick={downloadPDF}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            <BsDownload size={15} />
            Download PDF
          </button>
        </div>
      </div>

      {/* Main 12-Column Analytics Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Summary Column */}
        <div className="space-y-6 lg:col-span-4">
          {/* Overall Score Card */}
          <div className="saas-card rounded-2xl p-6 text-center">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overall score
            </p>
            <div className="mx-auto mt-5 h-36 w-36 font-mono-tabular">
              <CircularProgressbar
                value={percentage}
                text={`${numericScore.toFixed(1)}/10`}
                strokeWidth={7}
                styles={buildStyles({
                  textSize: "19px",
                  pathColor: isDark ? "#818cf8" : "#6366f1",
                  textColor: isDark ? "#f8fafc" : "#0f172a",
                  trailColor: isDark ? "#293548" : "#e2e8f0",
                })}
              />
            </div>

            <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-4">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {performanceText}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                {shortTagline}
              </p>
            </div>
          </div>

          {/* Skills Breakdown Card */}
          <div className="saas-card rounded-2xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Skills evaluation
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Averaged across all submitted responses
            </p>

            <div className="mt-6 space-y-5">
              {skills.map((skill) => {
                const widthPct = Math.max(0, Math.min(100, skill.value * 10));
                return (
                  <div key={skill.label}>
                    <div className="flex items-baseline justify-between text-sm mb-2">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {skill.label}
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-slate-950 dark:text-slate-50">
                        {skill.value.toFixed(1)}/10
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Trend & Question Breakdown Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Performance Trend Chart */}
          <div className="saas-card rounded-2xl p-6">
            <div className="flex items-baseline justify-between gap-2 mb-5">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Question score progression
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Score trajectory from opening warm-up to final hard prompt
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-slate-400 dark:text-slate-500">
                Scale 0–10
              </span>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={questionScoreData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor={isDark ? "#818cf8" : "#6366f1"}
                        stopOpacity={isDark ? 0.32 : 0.24}
                      />
                      <stop
                        offset="95%"
                        stopColor={isDark ? "#818cf8" : "#6366f1"}
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? "#293548" : "#e2e8f0"}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 10]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#151f32" : "#ffffff",
                      borderColor: isDark ? "#293548" : "#e2e8f0",
                      borderRadius: "10px",
                      fontSize: "12px",
                      color: isDark ? "#f8fafc" : "#0f172a",
                      boxShadow: isDark
                        ? "0 8px 24px rgba(0, 0, 0, 0.45)"
                        : "0 8px 24px rgba(15, 23, 42, 0.08)",
                    }}
                    labelStyle={{ color: isDark ? "#f8fafc" : "#0f172a", fontWeight: 600 }}
                    itemStyle={{ color: isDark ? "#a5b4fc" : "#4f46e5" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke={isDark ? "#818cf8" : "#4f46e5"}
                    fill="url(#scoreFill)"
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: isDark ? "#818cf8" : "#4f46e5",
                      strokeWidth: 2,
                      stroke: isDark ? "#151f32" : "#ffffff",
                    }}
                    activeDot={{ r: 6, fill: isDark ? "#a5b4fc" : "#4338ca" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Question Breakdown List */}
          <div className="saas-card overflow-hidden rounded-2xl">
            <div className="border-b border-slate-200/80 dark:border-slate-800 px-6 py-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Question-by-question breakdown
              </h2>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {questionWiseScore.map((q, index) => (
                <div key={index} className="p-6 space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <p className="font-mono-tabular text-xs font-medium text-slate-400 dark:text-slate-500">
                        Question {index + 1}
                      </p>
                      <p className="text-sm sm:text-base font-semibold leading-6 text-slate-900 dark:text-slate-100">
                        {q.question || "Question details unavailable"}
                      </p>
                    </div>

                    <span className="font-mono-tabular text-sm font-bold text-indigo-700 dark:text-indigo-400 shrink-0">
                      {q.score ?? 0}/10
                    </span>
                  </div>

                  <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 px-4 py-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                    <p className="text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                      Interviewer feedback
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-300">
                      {q.feedback && q.feedback.trim() !== ""
                        ? q.feedback
                        : "No feedback available for this question."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Step3Report;