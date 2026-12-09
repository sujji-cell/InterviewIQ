import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setUserData } from "../redux/userSlice.js";

export const THEME_STORAGE_KEY = "interviewiq-theme";
const VALID_THEMES = new Set(["light", "dark", "system"]);

const ThemeContext = createContext({
  theme: "system",
  resolvedTheme: "light",
  systemTheme: "light",
  isDark: false,
  setTheme: () => {},
});

function getSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getInitialTheme() {
  if (typeof window === "undefined") return "system";
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored && VALID_THEMES.has(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return "system";
}

function applyResolvedThemeToDom(resolved, { animate = false } = {}) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (animate && !prefersReducedMotion) {
    root.classList.add("theme-transitioning");
    window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
    }, 230);
  }

  root.setAttribute("data-theme", resolved);
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }) {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const [theme, setThemeState] = useState(getInitialTheme);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const syncedUserIdRef = useRef(null);
  const hasMountedRef = useRef(false);

  const resolvedTheme = theme === "system" ? systemTheme : theme;
  const isDark = resolvedTheme === "dark";

  // Keep DOM synchronized whenever resolvedTheme changes
  useEffect(() => {
    applyResolvedThemeToDom(resolvedTheme, { animate: hasMountedRef.current });
    hasMountedRef.current = true;
  }, [resolvedTheme]);

  // Listen for OS prefers-color-scheme changes automatically
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    if (mq.addEventListener) {
      mq.addEventListener("change", handleChange);
    } else if (mq.addListener) {
      mq.addListener(handleChange);
    }

    return () => {
      if (mq.removeEventListener) {
        mq.removeEventListener("change", handleChange);
      } else if (mq.removeListener) {
        mq.removeListener(handleChange);
      }
    };
  }, []);

  // Multi-tab sync via localStorage storage event
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const next = event.newValue;
      if (next && VALID_THEMES.has(next)) {
        setThemeState(next);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Sync saved theme preference once per authenticated user login
  useEffect(() => {
    const uid = userData?._id;
    if (!uid) {
      syncedUserIdRef.current = null;
      return;
    }
    if (syncedUserIdRef.current === uid) return;
    syncedUserIdRef.current = uid;

    const savedPref = userData?.themePreference;
    if (savedPref && VALID_THEMES.has(savedPref)) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, savedPref);
      } catch {
        // Ignore
      }
      // Schedule asynchronously to avoid cascading synchronous renders in effect
      queueMicrotask(() => {
        setThemeState((prev) => (prev === savedPref ? prev : savedPref));
      });
    }
  }, [userData]);

  const setTheme = useCallback(
    (nextTheme) => {
      if (!VALID_THEMES.has(nextTheme)) return;

      setThemeState(nextTheme);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage write errors
      }

      if (userData?._id) {
        dispatch(setUserData({ ...userData, themePreference: nextTheme }));
        axios
          .patch("/api/user/theme", { theme: nextTheme }, { withCredentials: true })
          .catch(() => {
            // Local preference still persists even if offline
          });
      }
    },
    [dispatch, userData]
  );

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      systemTheme,
      isDark,
      setTheme,
    }),
    [theme, resolvedTheme, systemTheme, isDark, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  return useContext(ThemeContext);
}
