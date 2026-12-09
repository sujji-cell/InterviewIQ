import { useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import {
  BsArrowRight,
  BsCheckCircleFill,
  BsCpu,
  BsFileEarmarkText,
  BsFolder2Open,
  BsBriefcase,
  BsMortarboard,
} from "react-icons/bs";
import { ServerUrl } from "../../App.jsx";

function TagGroup({ title, items, accent = false }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {title}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
              accent
                ? "border-indigo-200/80 bg-indigo-50/70 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200"
                : "border-slate-200 bg-slate-50 text-slate-700 dark:border-[#293548] dark:bg-[#1E293B] dark:text-slate-200"
            }`}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function Stage1ResumeSummary({ session, onSessionUpdated }) {
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const analysis = session?.resumeAnalysis || {};

  const handleBeginVerbal = async () => {
    if (starting) return;
    setStarting(true);
    setErrorMsg("");
    try {
      const res = await axios.post(
        `${ServerUrl}/api/unified-interview/${session._id}/begin-verbal`,
        {},
        { withCredentials: true }
      );
      if (res.data?.session) {
        onSessionUpdated(res.data.session);
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Could not transition to verbal interview. Please try again."
      );
    } finally {
      setStarting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Confirmation Banner */}
      <div className="saas-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-green-700 dark:text-green-400">
              <BsCheckCircleFill size={14} className="text-green-600 dark:text-green-400" />
              Resume analyzed · 50 credits applied to full session
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
              Resume Analysis Summary
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {analysis.summary ||
                `Extracted technical background from ${session?.resumeFile?.originalName || "your resume"} to personalize your verbal interview questions.`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 dark:border-[#293548] dark:bg-[#0F172A] px-4 py-3 text-xs space-y-1 shrink-0">
            <p className="font-semibold text-slate-900 dark:text-slate-100">{session.targetRole}</p>
            <p className="text-slate-500 dark:text-slate-400">
              {session.experienceLevel} ·{" "}
              <span className="uppercase font-mono-tabular font-semibold text-indigo-700 dark:text-indigo-300">
                {session.programmingLanguage}
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
              <BsFileEarmarkText size={12} />
              {session.resumeFile?.originalName || "Resume.pdf"}
            </p>
          </div>
        </div>

        {/* Extracted Skills & Tech Stack */}
        <div className="grid gap-5 border-t border-slate-100 dark:border-[#293548] pt-6 md:grid-cols-2">
          <div className="space-y-5">
            <TagGroup title="Technical Skills" items={analysis.technicalSkills} accent />
            <TagGroup title="Programming Languages" items={analysis.programmingLanguages} />
            <TagGroup title="Frameworks & Libraries" items={analysis.frameworks} />
            <TagGroup title="Tools & Infrastructure" items={analysis.tools} />
            <TagGroup title="Key Technical Concepts" items={analysis.keyConcepts} accent />
          </div>

          <div className="space-y-4">
            {analysis.projects?.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 dark:border-[#293548] dark:bg-[#1E293B]/65 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <BsFolder2Open size={14} className="text-indigo-600 dark:text-indigo-400" />
                  Extracted Projects
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300 list-disc list-inside">
                  {analysis.projects.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.workExperience?.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 dark:border-[#293548] dark:bg-[#1E293B]/65 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <BsBriefcase size={14} className="text-indigo-600 dark:text-indigo-400" />
                  Work Experience
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300 list-disc list-inside">
                  {analysis.workExperience.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.education?.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 dark:border-[#293548] dark:bg-[#1E293B]/65 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <BsMortarboard size={14} className="text-indigo-600 dark:text-indigo-400" />
                  Education
                </p>
                <ul className="mt-2 space-y-1 text-xs leading-5 text-slate-600 dark:text-slate-300 list-disc list-inside">
                  {analysis.education.map((ed, idx) => (
                    <li key={idx}>{ed}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
          >
            {errorMsg}
          </div>
        )}

        {/* Transition CTA */}
        <div className="border-t border-slate-100 dark:border-[#293548] pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <BsCpu size={14} className="text-indigo-600 dark:text-indigo-400" />
            <span>
              5 personalized verbal questions, 3 DSA coding problems, and 10 technical MCQs are ready.
            </span>
          </div>

          <button
            type="button"
            onClick={handleBeginVerbal}
            disabled={starting}
            className="btn-accent group inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap disabled:opacity-60"
          >
            <span>{starting ? "Opening Verbal Studio..." : "Begin Verbal Interview"}</span>
            {!starting && (
              <BsArrowRight
                size={15}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default Stage1ResumeSummary;
