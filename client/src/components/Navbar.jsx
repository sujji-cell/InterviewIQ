import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BsRobot, BsCoin, BsChevronDown } from "react-icons/bs";
import {
  HiOutlineLogout,
  HiOutlineClock,
  HiOutlineMenuAlt2,
  HiOutlineMicrophone,
  HiOutlineCreditCard,
} from "react-icons/hi";
import { FaUserAstronaut } from "react-icons/fa";
import AuthModel from "./AuthModel.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { setUserData } from "../redux/userSlice.js";
import { ServerUrl } from "../App.jsx";

function Navbar({ pageTitle = "Overview", onOpenMobileMenu, onOpenAuth }) {
  const { userData } = useSelector((state) => state.user);
  const [showCreditPopup, setShowCreditPopup] = useState(false);
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [localShowAuth, setLocalShowAuth] = useState(false);

  const navRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const triggerAuth = () => {
    if (onOpenAuth) {
      onOpenAuth();
    } else {
      setLocalShowAuth(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setShowCreditPopup(false);
        setShowUserPopup(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowCreditPopup(false);
        setShowUserPopup(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post(`${ServerUrl}/api/auth/logout`, {}, {
        withCredentials: true,
      });
      dispatch(setUserData(null));
      setShowUserPopup(false);
      setShowCreditPopup(false);
      navigate("/auth");
    } catch (error) {
      console.error("Logout error:", error.response?.data || error.message);
    }
  };

  const closePopups = () => {
    setShowCreditPopup(false);
    setShowUserPopup(false);
  };

  return (
    <>
      <header
        ref={navRef}
        className="saas-header sticky top-0 z-20 h-14 sm:h-16 w-full border-b backdrop-blur-md"
      >
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left Zone: Mobile Menu + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            {onOpenMobileMenu && (
              <button
                type="button"
                onClick={onOpenMobileMenu}
                aria-label="Open navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-[#293548] dark:bg-[#151F32] dark:text-slate-300 dark:hover:bg-[#1E293B] dark:hover:text-slate-50 lg:hidden shrink-0"
              >
                <HiOutlineMenuAlt2 size={19} />
              </button>
            )}

            {/* Mobile brand mark when sidebar is collapsed */}
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2 lg:hidden whitespace-nowrap shrink-0"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#111827] dark:bg-indigo-500 text-white">
                <BsRobot size={15} />
              </span>
              <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Interview<span className="text-indigo-600 dark:text-indigo-400">IQ</span>
              </span>
            </button>

            {/* Desktop Contextual Breadcrumb */}
            <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap"
              >
                Workspace
              </button>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {pageTitle}
              </span>
            </div>
          </div>

          {/* Right Zone: Theme Toggle + Credits + Account / Sign In */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Theme Selector (Light / Dark / System) */}
            <ThemeToggle onOpen={closePopups} />

            {/* Credits Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowCreditPopup((prev) => !prev);
                  setShowUserPopup(false);
                }}
                aria-expanded={showCreditPopup}
                className="flex h-9 items-center gap-2 rounded-lg border border-slate-200/90 bg-white px-3 text-xs sm:text-sm font-medium text-slate-700 shadow-2xs transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 dark:border-[#293548] dark:bg-[#151F32] dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:bg-[#1E293B] whitespace-nowrap shrink-0"
              >
                <BsCoin className="text-amber-500 dark:text-amber-400 shrink-0" size={15} />
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-50">
                  {userData?.credits ?? 0}
                </span>
                <span className="hidden sm:inline text-slate-500 dark:text-slate-400">credits</span>
                <BsChevronDown
                  size={10}
                  className={`text-slate-400 transition-transform duration-150 ${
                    showCreditPopup ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {showCreditPopup && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="saas-dropdown absolute right-0 mt-2 w-64 rounded-xl p-4 z-40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Credit balance
                      </span>
                      <BsCoin className="text-amber-500 dark:text-amber-400" size={16} />
                    </div>

                    <div className="mt-3 rounded-lg bg-slate-50 border border-slate-200/70 dark:bg-[#0F172A] dark:border-[#293548] px-4 py-3 text-center">
                      <div className="font-mono-tabular text-3xl font-bold text-slate-900 dark:text-slate-50">
                        {userData?.credits ?? 0}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        50 credits per interview session
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        closePopups();
                        navigate("/pricing");
                      }}
                      className="btn-accent mt-3 w-full rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
                    >
                      Get more credits
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Account Dropdown or Sign In CTA */}
            {userData ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserPopup((prev) => !prev);
                    setShowCreditPopup(false);
                  }}
                  aria-expanded={showUserPopup}
                  className="flex h-9 items-center gap-2 rounded-lg border border-slate-200/90 bg-white pl-1.5 pr-2.5 text-sm font-medium text-slate-700 shadow-2xs transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 dark:border-[#293548] dark:bg-[#151F32] dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:bg-[#1E293B] whitespace-nowrap shrink-0"
                >
                  {userData?.profilePic ? (
                    <img
                      src={userData.profilePic}
                      alt={userData?.name || "Profile"}
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 rounded-md object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/70 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-400/30">
                      <FaUserAstronaut size={13} />
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[110px] truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {userData?.name?.split(" ")[0] || "Account"}
                  </span>
                  <BsChevronDown
                    size={10}
                    className={`text-slate-400 transition-transform duration-150 ${
                      showUserPopup ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {showUserPopup && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="saas-dropdown absolute right-0 mt-2 w-64 overflow-hidden rounded-xl z-40"
                    >
                      <div className="border-b border-slate-100 bg-slate-50/70 dark:border-[#293548] dark:bg-[#0F172A]/80 px-4 py-3">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
                          {userData?.name || "Candidate"}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {userData?.email || "Signed in"}
                        </p>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            closePopups();
                            navigate("/interview");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-[#1E293B] dark:hover:text-white"
                        >
                          <HiOutlineMicrophone size={16} className="text-slate-400" />
                          Start new interview
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            closePopups();
                            navigate("/history");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-[#1E293B] dark:hover:text-white"
                        >
                          <HiOutlineClock size={16} className="text-slate-400" />
                          Interview history
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            closePopups();
                            navigate("/pricing");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-[#1E293B] dark:hover:text-white"
                        >
                          <HiOutlineCreditCard size={16} className="text-slate-400" />
                          Credits & plans
                        </button>

                        <div className="my-1 border-t border-slate-100 dark:border-[#293548]" />

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                        >
                          <HiOutlineLogout size={16} />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={triggerAuth}
                className="btn-primary h-9 rounded-lg px-4 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {localShowAuth && <AuthModel onClose={() => setLocalShowAuth(false)} />}
    </>
  );
}

export default Navbar;