import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { useTheme } from "../context/ThemeContext.jsx";

function Timer({ timeLeft, totalTime }) {
  const { isDark } = useTheme();
  const safeTotal = totalTime > 0 ? totalTime : 60;
  const percentage = Math.max(0, Math.min(100, (timeLeft / safeTotal) * 100));

  const ringColor =
    percentage > 45
      ? isDark
        ? "#818cf8"
        : "#6366f1"
      : percentage > 20
      ? isDark
        ? "#f59e0b"
        : "#d97706"
      : isDark
      ? "#ef4444"
      : "#dc2626";

  const textColor =
    percentage <= 20
      ? isDark
        ? "#f87171"
        : "#dc2626"
      : isDark
      ? "#f8fafc"
      : "#0f172a";

  const trailColor = isDark ? "#293548" : "#e2e8f0";

  return (
    <div className="h-24 w-24 font-mono-tabular">
      <CircularProgressbar
        value={percentage}
        text={`${timeLeft}s`}
        strokeWidth={7}
        styles={buildStyles({
          textSize: "24px",
          pathColor: ringColor,
          textColor,
          trailColor,
          pathTransitionDuration: 0.4,
        })}
      />
    </div>
  );
}

export default Timer;