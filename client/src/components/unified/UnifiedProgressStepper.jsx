import { BsCheck2 } from "react-icons/bs";

const STAGES = [
  { id: "resume_analysis", num: "01", label: "Resume Analysis" },
  { id: "verbal_interview", num: "02", label: "Verbal Interview" },
  { id: "dsa_assessment", num: "03", label: "DSA Challenge" },
  { id: "technical_quiz", num: "04", label: "Technical Quiz" },
  { id: "final_report", num: "05", label: "Final Report" },
];

const STAGE_ORDER = {
  configure: -1,
  resume_analysis: 0,
  verbal_interview: 1,
  dsa_assessment: 2,
  technical_quiz: 3,
  final_report: 4,
};

function UnifiedProgressStepper({ currentStage = "configure", isCompleted = false }) {
  const currentIdx = STAGE_ORDER[currentStage] ?? -1;

  return (
    <nav
      aria-label="Unified interview progress"
      className="saas-card rounded-2xl px-4 py-3.5 sm:px-6"
    >
      <ol className="grid grid-cols-5 gap-2 sm:flex sm:items-center sm:justify-between">
        {STAGES.map((stage, idx) => {
          const completed = isCompleted || currentIdx > idx;
          const active = !isCompleted && currentIdx === idx;

          return (
            <li
              key={stage.id}
              className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 sm:flex-1 min-w-0"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono-tabular text-[11px] font-bold transition-all ${
                  completed
                    ? "bg-indigo-600 dark:bg-indigo-500 text-white"
                    : active
                    ? "bg-[#111827] text-white ring-4 ring-indigo-100 dark:bg-indigo-400 dark:text-slate-950 dark:ring-indigo-500/25"
                    : "bg-slate-100 text-slate-400 border border-slate-200 dark:bg-[#1E293B] dark:text-slate-400 dark:border-[#293548]"
                }`}
              >
                {completed ? <BsCheck2 size={15} /> : stage.num}
              </span>

              <span
                className={`text-[10px] sm:text-xs font-semibold text-center sm:text-left truncate leading-tight ${
                  active
                    ? "text-slate-950 dark:text-slate-50"
                    : completed
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {stage.label}
              </span>

              {idx < STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`hidden md:block h-px flex-1 mx-1 ${
                    completed
                      ? "bg-indigo-300 dark:bg-indigo-500/50"
                      : "bg-slate-200 dark:bg-[#293548]"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default UnifiedProgressStepper;
