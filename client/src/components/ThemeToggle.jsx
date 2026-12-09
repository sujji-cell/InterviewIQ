import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineDesktopComputer,
} from "react-icons/hi";
import { BsCheck2 } from "react-icons/bs";
import { useTheme } from "../context/ThemeContext.jsx";

const THEME_OPTIONS = [
  {
    id: "light",
    label: "Light",
    description: "Clean bright surface",
    icon: HiOutlineSun,
  },
  {
    id: "dark",
    label: "Dark",
    description: "Low-glare developer dark",
    icon: HiOutlineMoon,
  },
  {
    id: "system",
    label: "System",
    description: "Match OS appearance",
    icon: HiOutlineDesktopComputer,
  },
];

function ThemeToggle({ onOpen }) {
  const { theme, systemTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const currentOption =
    THEME_OPTIONS.find((opt) => opt.id === theme) || THEME_OPTIONS[2];
  const TriggerIcon = currentOption.icon;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next && onOpen) onOpen();
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Appearance theme: ${currentOption.label}`}
        title={`Theme: ${currentOption.label}`}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-all duration-150 hover:border-indigo-300 hover:bg-slate-50 hover:text-slate-900 dark:border-[#293548] dark:bg-[#151F32] dark:text-slate-300 dark:hover:border-indigo-400/50 dark:hover:bg-[#1E293B] dark:hover:text-slate-50 shrink-0"
      >
        <TriggerIcon size={17} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Select appearance theme"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="saas-dropdown absolute right-0 mt-2 w-52 overflow-hidden rounded-xl p-1.5 z-50"
          >
            <p className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-400">
              Appearance
            </p>
            <div className="space-y-0.5">
              {THEME_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = theme === option.id;
                const subtitle =
                  option.id === "system"
                    ? `OS default (${systemTheme === "dark" ? "Dark" : "Light"})`
                    : option.description;

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      setTheme(option.id);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 ${
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-[#1E293B] dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        size={16}
                        className={`shrink-0 ${
                          active
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-slate-400 dark:text-slate-400"
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold leading-tight">
                          {option.label}
                        </span>
                        <span className="block text-[10px] leading-tight text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {subtitle}
                        </span>
                      </span>
                    </span>

                    {active && (
                      <BsCheck2
                        size={15}
                        className="shrink-0 text-indigo-600 dark:text-indigo-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ThemeToggle;
