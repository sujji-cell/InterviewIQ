import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { motion } from "motion/react";
import {
  BsArrowRight,
  BsCheckCircleFill,
  BsClock,
  BsCodeSlash,
  BsCoin,
  BsExclamationTriangle,
  BsFileEarmarkPdf,
  BsListCheck,
  BsMic,
  BsPlayCircle,
  BsShieldCheck,
} from "react-icons/bs";
import { ServerUrl } from "../../App.jsx";
import { setUserData } from "../../redux/userSlice.js";

const DEFAULT_ROLES = [
  "MERN Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Python Developer",
  "Software Engineer",
  "Data Analyst",
  "Machine Learning Engineer",
];

const EXPERIENCE_LEVELS = [
  "Entry-Level / Fresher (0–1 years)",
  "Junior Engineer (1–2 years)",
  "Mid-Level Engineer (2–4 years)",
  "Senior Engineer (4+ years)",
];

const LANGUAGES = [
  { id: "javascript", label: "JavaScript (Node.js)" },
  { id: "python", label: "Python 3" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
];

const INTERVIEW_COST = 50;

function generateIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `uid-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function Stage0Configure({ supportedRoles, activeSession, onSessionStarted }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const roles = supportedRoles?.length ? supportedRoles : DEFAULT_ROLES;
  const [targetRole, setTargetRole] = useState(userData?.targetRole || roles[0]);
  const [experienceLevel, setExperienceLevel] = useState(EXPERIENCE_LEVELS[2]);
  const [programmingLanguage, setProgrammingLanguage] = useState("javascript");
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [refundNotice, setRefundNotice] = useState("");

  const idempotencyKeyRef = useRef(generateIdempotencyKey());
  const fileInputRef = useRef(null);

  const availableCredits = userData?.credits ?? 0;
  const hasEnoughCredits = availableCredits >= INTERVIEW_COST;

  const handleFileChange = (file) => {
    setErrorMsg("");
    setRefundNotice("");
    if (!file) {
      setResumeFile(null);
      return;
    }
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrorMsg("Please upload a valid PDF resume (.pdf).");
      setResumeFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Resume file exceeds the 5 MB limit. Please upload a smaller PDF.");
      setResumeFile(null);
      return;
    }
    setResumeFile(file);
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const handleStart = async () => {
    if (submitting) return;
    setErrorMsg("");
    setRefundNotice("");

    if (!hasEnoughCredits) {
      navigate("/pricing");
      return;
    }

    if (!targetRole.trim()) {
      setErrorMsg("Please select your target job role.");
      return;
    }

    if (!resumeFile) {
      setErrorMsg("Please upload your resume in PDF format to personalize your interview.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("targetRole", targetRole.trim());
      formData.append("experienceLevel", experienceLevel);
      formData.append("programmingLanguage", programmingLanguage);
      formData.append("idempotencyKey", idempotencyKeyRef.current);
      formData.append("resume", resumeFile);

      const res = await axios.post(`${ServerUrl}/api/unified-interview/start`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (userData && typeof res.data?.creditsLeft === "number") {
        dispatch(setUserData({ ...userData, credits: res.data.creditsLeft, targetRole }));
      }

      if (res.data?.session) {
        onSessionStarted(res.data.session);
      }
    } catch (error) {
      const data = error.response?.data || {};
      if (data.code === "INSUFFICIENT_CREDITS" || error.response?.status === 402) {
        navigate("/pricing");
        return;
      }

      if (userData && typeof data.creditsLeft === "number") {
        dispatch(setUserData({ ...userData, credits: data.creditsLeft }));
      }

      if (data.refunded) {
        setRefundNotice(
          "Your 50 credits were automatically refunded because resume analysis could not complete."
        );
      }

      setErrorMsg(
        data.message || "Unable to initialize the interview session. Please try again."
      );
      idempotencyKeyRef.current = generateIdempotencyKey();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Active Incomplete Interview Resume Banner */}
      {activeSession && (
        <div className="saas-card rounded-2xl border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/10 p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white">
              <BsPlayCircle size={18} />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-950 dark:text-slate-50">
                Resume Interview #{String(activeSession.sessionNumber || 1).padStart(3, "0")} —{" "}
                {activeSession.targetRole}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                You already have an active session in progress (current stage:{" "}
                <span className="font-semibold text-indigo-700 dark:text-indigo-300 capitalize">
                  {(activeSession.currentStage || "verbal_interview").replace(/_/g, " ")}
                </span>
                ). Resume without paying another 50 credits.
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
        </div>
      )}

      {/* Main Two-Column Setup Grid */}
      <div className="saas-card overflow-hidden rounded-2xl grid lg:grid-cols-12">
        {/* Left: Interview Overview & Credit Cost */}
        <div className="border-b border-slate-200/80 bg-slate-50/80 dark:border-[#293548] dark:bg-[#0F172A]/85 p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r flex flex-col justify-between gap-8">
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
              Unified Technical Interview
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl text-balance">
              One session. Three stages. One AI report.
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Complete your resume-grounded verbal interview, live DSA coding challenge, and role-specific technical quiz seamlessly in one continuous session.
            </p>

            {/* Interview Overview Checklist */}
            <div className="mt-7 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Interview Overview
              </p>
              <ul className="space-y-3.5">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-indigo-600 dark:bg-[#151F32] dark:border-[#293548] dark:text-indigo-400">
                    <BsMic size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Stage 1–2: Resume Analysis & Verbal Interview
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      AI extracts your skills & projects and conducts 5 progressive voice/text questions.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-800 dark:bg-[#151F32] dark:border-[#293548] dark:text-slate-200">
                    <BsCodeSlash size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Stage 3: 3 DSA Coding Questions
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Easy, Easy-Medium, and Medium problems in Monaco IDE with 4 automated test cases each.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-indigo-600 dark:bg-[#151F32] dark:border-[#293548] dark:text-indigo-400">
                    <BsListCheck size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Stage 4–5: 10 Technical MCQs & Final AI Report
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Role-specific quiz followed by a consolidated weighted report (30% Verbal · 40% DSA · 30% Quiz).
                    </p>
                  </div>
                </li>

                <li className="flex items-center gap-3 pt-1 text-xs text-slate-600 dark:text-slate-300">
                  <BsClock size={14} className="text-slate-400 shrink-0" />
                  <span>Estimated duration: 60–75 minutes (progress auto-saved across refreshes)</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Transparent Single-Charge Credit Summary */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#293548] dark:bg-[#151F32] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <BsCoin className="text-amber-500 dark:text-amber-400" size={15} />
                Total interview cost
              </span>
              <span className="font-mono-tabular text-sm font-bold text-slate-950 dark:text-slate-50">
                {INTERVIEW_COST} credits
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Your available balance</span>
              <span
                className={`font-mono-tabular font-bold ${
                  hasEnoughCredits
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {availableCredits} credits
              </span>
            </div>

            <div className="border-t border-slate-100 dark:border-[#293548] pt-2.5 flex items-start gap-2 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
              <BsShieldCheck size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <span>
                Charged once at start. No extra fees for DSA, Quiz, page refreshes, or revisiting reports. Automatic refund if resume analysis fails.
              </span>
            </div>
          </div>
        </div>

        {/* Right: Configuration Form */}
        <div className="p-6 sm:p-8 lg:col-span-7 bg-white dark:bg-[#151F32] space-y-6">
          {/* Insufficient Credits Blocker */}
          {!hasEnoughCredits && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <BsExclamationTriangle size={17} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                    Insufficient credits ({availableCredits} / {INTERVIEW_COST} required)
                  </p>
                  <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300/90">
                    Add credits to start a complete unified technical interview session.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate("/pricing")}
                className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Go to Credits & Plans
              </button>
            </div>
          )}

          {/* Role & Experience */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="unified-target-role"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Target job role <span className="text-red-500">*</span>
              </label>
              <select
                id="unified-target-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                disabled={submitting}
                className="saas-input w-full rounded-xl px-3.5 py-2.5 text-sm font-medium"
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="unified-experience"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Experience level <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <select
                id="unified-experience"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                disabled={submitting}
                className="saas-input w-full rounded-xl px-3.5 py-2.5 text-sm font-medium"
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* DSA Programming Language */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
              Preferred programming language for DSA coding
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LANGUAGES.map((lang) => {
                const selected = programmingLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => setProgrammingLanguage(lang.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                      selected
                        ? "border-indigo-600 bg-indigo-50/90 text-indigo-700 shadow-2xs dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200"
                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50 dark:border-[#293548] dark:bg-[#0F172A] dark:text-slate-300 dark:hover:border-indigo-400/50 dark:hover:bg-[#1E293B]"
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Resume PDF Upload */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Upload resume (PDF) <span className="text-red-500">*</span>
              </label>
              {resumeFile && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setResumeFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Change file
                </button>
              )}
            </div>

            <div
              onClick={() => !submitting && fileInputRef.current?.click()}
              className={`group rounded-xl border border-dashed p-6 text-center transition-all cursor-pointer ${
                resumeFile
                  ? "border-green-300 bg-green-50/40 dark:border-green-500/40 dark:bg-green-500/10"
                  : "border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-[#293548] dark:bg-[#0F172A]/70 dark:hover:border-indigo-400/60 dark:hover:bg-indigo-500/10"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />

              <span
                className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl border bg-white dark:bg-[#151F32] shadow-2xs ${
                  resumeFile
                    ? "border-green-200 text-green-600 dark:border-green-500/40 dark:text-green-400"
                    : "border-slate-200 text-indigo-600 dark:border-[#293548] dark:text-indigo-400"
                }`}
              >
                {resumeFile ? <BsCheckCircleFill size={19} /> : <BsFileEarmarkPdf size={19} />}
              </span>

              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100 truncate px-2">
                {resumeFile ? resumeFile.name : "Click to upload your resume (PDF, max 5 MB)"}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {resumeFile
                  ? `${(resumeFile.size / 1024).toFixed(1)} KB · Ready for AI extraction`
                  : "AI extracts your skills, projects, frameworks, and experience to personalize Stage 2."}
              </p>
            </div>
          </div>

          {refundNotice && (
            <div className="rounded-xl border border-green-200 bg-green-50 dark:border-green-500/30 dark:bg-green-500/10 px-4 py-3 text-xs font-medium text-green-800 dark:text-green-300">
              {refundNotice}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-xs leading-5 text-red-700 dark:text-red-300"
            >
              {errorMsg}
            </div>
          )}

          {/* Start CTA */}
          <div className="pt-1">
            {hasEnoughCredits ? (
              <button
                type="button"
                onClick={handleStart}
                disabled={submitting || !resumeFile || !targetRole}
                className="btn-accent group flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <span>
                  {submitting
                    ? "Analyzing resume & initializing all 3 stages..."
                    : `Start Unified Interview (${INTERVIEW_COST} credits)`}
                </span>
                {!submitting && (
                  <BsArrowRight
                    size={16}
                    className="transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/pricing")}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold whitespace-nowrap"
              >
                Get Credits to Start Interview
                <BsArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Stage0Configure;
