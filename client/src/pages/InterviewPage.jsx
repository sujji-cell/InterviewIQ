import { useState } from "react";
import { BsCheck2 } from "react-icons/bs";
import AppLayout from "../components/AppLayout.jsx";
import Step1Setup from "../components/Step1Setup.jsx";
import Step2Interview from "../components/Step2Interview.jsx";
import Step3Report from "../components/Step3Report.jsx";

const STEPS = [
  { id: 1, label: "Setup" },
  { id: 2, label: "Live Interview" },
  { id: 3, label: "Report" },
];

function InterviewPage() {
  const [step, setStep] = useState(1);
  const [interviewData, setInterviewData] = useState(null);

  return (
    <AppLayout
      title={
        step === 1
          ? "Interview Setup"
          : step === 2
          ? "Live Interview"
          : "Performance Report"
      }
      showFooter={step !== 2}
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
        {/* Compact Stepper Bar */}
        <nav aria-label="Interview progress" className="saas-card rounded-xl px-4 py-3 sm:px-6">
          <ol className="flex items-center justify-between gap-2 sm:gap-4">
            {STEPS.map((item, idx) => {
              const isCompleted = step > item.id;
              const isCurrent = step === item.id;
              return (
                <li
                  key={item.id}
                  className="flex flex-1 items-center gap-2.5 min-w-0"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono-tabular text-xs font-semibold transition-colors ${
                      isCompleted
                        ? "bg-indigo-600 text-white"
                        : isCurrent
                        ? "bg-[#111827] text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isCompleted ? <BsCheck2 size={15} /> : item.id}
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-medium truncate ${
                      isCurrent
                        ? "text-slate-950 font-semibold"
                        : isCompleted
                        ? "text-indigo-700"
                        : "text-slate-400"
                    }`}
                  >
                    {item.label}
                  </span>
                  {idx < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`hidden sm:block h-px flex-1 ${
                        step > item.id ? "bg-indigo-300" : "bg-slate-200"
                      }`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {step === 1 && (
          <Step1Setup
            onStart={(data) => {
              setInterviewData(data);
              setStep(2);
            }}
          />
        )}

        {step === 2 && (
          <Step2Interview
            interviewData={interviewData}
            onFinish={(report) => {
              setInterviewData(report);
              setStep(3);
            }}
          />
        )}

        {step === 3 && <Step3Report report={interviewData} />}
      </div>
    </AppLayout>
  );
}

export default InterviewPage;