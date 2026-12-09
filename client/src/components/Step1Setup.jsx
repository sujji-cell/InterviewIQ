import { useState } from "react";
import { motion } from "motion/react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import {
  FaUserTie,
  FaBriefcase,
  FaFileUpload,
  FaMicrophoneAlt,
  FaChartLine,
} from "react-icons/fa";
import { BsArrowRight, BsCheckCircleFill, BsCoin } from "react-icons/bs";
import { ServerUrl } from "../App.jsx";
import { setUserData } from "../redux/userSlice.js";

function Step1Setup({ onStart }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [mode, setMode] = useState("Technical");

  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [resumeText, setResumeText] = useState("");
  const [analysisDone, setAnalysisDone] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleUploadResume = async () => {
    if (!resumeFile || analyzing) return;
    setErrorMsg("");
    setAnalyzing(true);

    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/resume`,
        formData,
        { withCredentials: true }
      );

      setRole(result.data.role || "");
      setExperience(result.data.experience || "");
      setProjects(result.data.projects || []);
      setSkills(result.data.skills || []);
      setResumeText(result.data.resumeText || "");
      setAnalysisDone(true);
    } catch (error) {
      console.error(error);
      setErrorMsg(
        error.response?.data?.message ||
          "Could not analyze resume right now. You can still enter your role and experience manually."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStart = async () => {
    if (!role.trim() || !experience.trim() || loading) return;
    setErrorMsg("");
    setLoading(true);
    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/generate-questions`,
        { role, experience, mode, resumeText, projects, skills },
        { withCredentials: true }
      );
      if (userData && typeof result.data.creditsLeft === "number") {
        dispatch(setUserData({ ...userData, credits: result.data.creditsLeft }));
      }
      onStart(result.data);
    } catch (error) {
      console.error(error);
      setErrorMsg(
        error.response?.data?.message ||
          "Failed to generate interview questions. Please make sure you are signed in and have at least 50 credits."
      );
    } finally {
      setLoading(false);
    }
  };

  const highlights = [
    {
      icon: <FaUserTie size={15} />,
      title: "Role & seniority calibration",
      desc: "Questions adapt from fundamentals to deeper architectural or behavioral scenarios.",
    },
    {
      icon: <FaMicrophoneAlt size={15} />,
      title: "Voice & typed response studio",
      desc: "Speak naturally with browser speech recognition or refine your answers directly in text.",
    },
    {
      icon: <FaChartLine size={15} />,
      title: "Rubric evaluation & PDF report",
      desc: "Receive 0–10 ratings on confidence, communication, and correctness for every question.",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="saas-card overflow-hidden rounded-2xl grid lg:grid-cols-12"
    >
      {/* Left Context Panel */}
      <div className="border-b border-slate-200/80 bg-slate-50/80 p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r flex flex-col justify-between gap-8">
        <div>
          <p className="text-xs font-semibold text-indigo-600">
            Session configuration
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl text-balance">
            Configure your AI interview
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Enter your target role and experience level, or upload a PDF resume to automatically extract your skills and project history.
          </p>

          <ul className="mt-8 space-y-5">
            {highlights.map((item) => (
              <li key={item.title} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200/90 text-indigo-600 shadow-2xs">
                  {item.icon}
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-xs leading-5 text-slate-500">
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-slate-600">
              <BsCoin className="text-amber-500" size={14} />
              Session cost
            </span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              50 credits
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>Available balance</span>
            <span className="font-mono-tabular font-medium text-slate-700">
              {userData?.credits ?? 0} credits
            </span>
          </div>
        </div>
      </div>

      {/* Right Interactive Form */}
      <div className="p-6 sm:p-8 lg:col-span-7 bg-white">
        <div className="space-y-6">
          {/* Mode Segmented Control */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Interview mode
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              {[
                { value: "Technical", label: "Technical Interview" },
                { value: "HR", label: "HR & Behavioral" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMode(option.value)}
                  className={`rounded-lg px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap ${
                    mode === option.value
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Role & Experience */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="interview-role"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Target role
              </label>
              <div className="relative">
                <FaUserTie
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="interview-role"
                  type="text"
                  placeholder="e.g. Frontend Engineer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="saas-input w-full rounded-xl py-2.5 pl-10 pr-3.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="interview-experience"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Experience level
              </label>
              <div className="relative">
                <FaBriefcase
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="interview-experience"
                  type="text"
                  placeholder="e.g. 3 years"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="saas-input w-full rounded-xl py-2.5 pl-10 pr-3.5 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Resume Upload Dropzone */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Resume PDF <span className="font-normal text-slate-400">(optional)</span>
              </label>
              {analysisDone && (
                <button
                  type="button"
                  onClick={() => {
                    setAnalysisDone(false);
                    setResumeFile(null);
                    setProjects([]);
                    setSkills([]);
                    setResumeText("");
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Replace file
                </button>
              )}
            </div>

            {!analysisDone ? (
              <div
                onClick={() => document.getElementById("resumeUpload")?.click()}
                className="group rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center cursor-pointer transition-all duration-150 hover:border-indigo-400 hover:bg-indigo-50/40"
              >
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200 text-indigo-600 shadow-2xs transition-transform duration-150 group-hover:scale-105">
                  <FaFileUpload size={18} />
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  id="resumeUpload"
                  className="hidden"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
                <p className="mt-3 text-sm font-medium text-slate-800 truncate px-2">
                  {resumeFile
                    ? resumeFile.name
                    : "Click to upload your resume (PDF, max 5 MB)"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Extracts role, skills, and project experience to tailor questions
                </p>

                {resumeFile && (
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUploadResume();
                    }}
                    className="btn-primary mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {analyzing ? "Analyzing PDF..." : "Analyze Resume"}
                  </button>
                )}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-green-200 bg-green-50/50 p-5 space-y-4"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-green-800">
                  <BsCheckCircleFill size={15} className="text-green-600" />
                  Resume analyzed and applied
                </div>

                {projects.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Detected projects
                    </p>
                    <ul className="mt-1.5 list-disc list-inside text-xs leading-5 text-slate-600 space-y-1">
                      {projects.map((project, idx) => (
                        <li key={idx}>{project}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {skills.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Detected skills
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {skills.join(" · ")}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
            >
              {errorMsg}
            </div>
          )}

          {/* Submit CTA */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleStart}
              disabled={!role.trim() || !experience.trim() || loading}
              className="btn-accent group flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span>{loading ? "Generating tailored questions..." : "Start Interview"}</span>
              {!loading && (
                <BsArrowRight
                  size={16}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              )}
            </button>
            <p className="mt-2.5 text-center text-xs text-slate-400">
              Generates 5 timed questions (Easy → Medium → Hard) and deducts 50 credits upon start.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Step1Setup;