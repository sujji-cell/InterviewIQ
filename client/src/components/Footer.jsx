import { useNavigate } from "react-router-dom";
import { BsRobot } from "react-icons/bs";

function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="saas-footer mt-auto border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#111827] dark:bg-indigo-500 text-white">
              <BsRobot size={15} />
            </span>
            <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Interview<span className="text-indigo-600 dark:text-indigo-400">IQ</span>
            </span>
          </div>
          <p className="max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">
            One unified technical interview combining resume analysis, voice questioning, live DSA coding, role-specific MCQs, and a consolidated AI report.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="transition-colors hover:text-indigo-700 dark:hover:text-indigo-300 whitespace-nowrap"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => navigate("/interview")}
            className="transition-colors hover:text-indigo-700 dark:hover:text-indigo-300 whitespace-nowrap"
          >
            Start Interview
          </button>
          <button
            type="button"
            onClick={() => navigate("/history")}
            className="transition-colors hover:text-indigo-700 dark:hover:text-indigo-300 whitespace-nowrap"
          >
            Interview History
          </button>
          <button
            type="button"
            onClick={() => navigate("/pricing")}
            className="transition-colors hover:text-indigo-700 dark:hover:text-indigo-300 whitespace-nowrap"
          >
            Credits & Plans
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;