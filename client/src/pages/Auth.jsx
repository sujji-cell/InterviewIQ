import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsRobot, BsArrowLeft, BsEye, BsEyeSlash, BsArrowRight } from "react-icons/bs";
import { motion } from "motion/react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { FaTimes } from "react-icons/fa";
import { ServerUrl } from "../App.jsx";
import { setUserData } from "../redux/userSlice.js";
import ThemeToggle from "../components/ThemeToggle.jsx";

function Auth({ isModel = false, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setAuthError("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAuthError("");

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (isRegister && trimmedName.length < 2) {
      setAuthError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setAuthError(
        isRegister
          ? "Password must be at least 8 characters long."
          : "Please enter your password (at least 8 characters)."
      );
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { name: trimmedName, email: trimmedEmail, password }
        : { email: trimmedEmail, password };

      const res = await axios.post(`${ServerUrl}${endpoint}`, payload, {
        withCredentials: true,
      });

      const userPayload = res.data?.user ?? res.data;
      dispatch(setUserData(userPayload));

      if (isModel && onClose) {
        onClose();
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Authentication failed:", error);
      setAuthError(
        error.response?.data?.message ||
          (isRegister
            ? "Could not create your account. Please check your details and try again."
            : "Could not sign in. Please verify your email and password.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`flex flex-col items-center justify-center px-4 ${
        isModel
          ? "w-full bg-transparent py-0"
          : "saas-canvas min-h-screen py-12 relative"
      }`}
    >
      {!isModel && (
        <div className="relative z-20 flex w-full max-w-md items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            <BsArrowLeft size={14} />
            Back to Overview
          </button>
          <ThemeToggle />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="saas-card relative z-10 w-full max-w-md rounded-2xl p-7 sm:p-8"
      >
        {isModel && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in dialog"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-[#1E293B] dark:hover:text-slate-100"
          >
            <FaTimes size={15} />
          </button>
        )}

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111827] dark:bg-indigo-500 text-white shadow-xs">
            <BsRobot size={18} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Interview<span className="text-indigo-600 dark:text-indigo-400">IQ</span>
          </span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 text-balance">
          {isRegister ? "Create your workspace account" : "Sign in to your workspace"}
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {isRegister
            ? "Create an account to save interviews, DSA submissions, quizzes, and receive 100 starter credits."
            : "Sign in with your email and password to access your saved interviews and performance reports."}
        </p>

        {/* Segmented Auth Mode Switcher */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-[#0F172A] p-1 border border-transparent dark:border-[#293548]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            onClick={() => switchMode("login")}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              !isRegister
                ? "bg-white text-slate-950 shadow-2xs dark:bg-[#1E293B] dark:text-slate-50"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            onClick={() => switchMode("register")}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              isRegister
                ? "bg-white text-slate-950 shadow-2xs dark:bg-[#1E293B] dark:text-slate-50"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {isRegister && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="saas-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="saas-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              {isRegister && (
                <span className="text-[11px] text-slate-400 dark:text-slate-400">
                  Min. 8 characters
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? "Create a strong password" : "Enter your password"}
                className="saas-input w-full rounded-xl py-2.5 pl-3.5 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              >
                {showPassword ? <BsEyeSlash size={16} /> : <BsEye size={16} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="auth-confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="saas-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-accent group flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60 whitespace-nowrap"
          >
            <span>
              {isSubmitting
                ? isRegister
                  ? "Creating account..."
                  : "Signing in..."
                : isRegister
                ? "Create Account"
                : "Sign In"}
            </span>
            {!isSubmitting && (
              <BsArrowRight
                size={15}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 dark:border-[#293548] pt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {isRegister ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              New to InterviewIQ?{" "}
              <button
                type="button"
                onClick={() => switchMode("register")}
                className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Create an account
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default Auth;