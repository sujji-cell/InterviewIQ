import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import {
  HiOutlineHome,
  HiOutlineMicrophone,
  HiOutlineClock,
  HiOutlineCreditCard,
  HiOutlineX,
} from "react-icons/hi";
import { BsRobot } from "react-icons/bs";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import AuthModel from "./AuthModel.jsx";

const PRIMARY_NAV = [
  { label: "Overview", path: "/", icon: HiOutlineHome, requiresAuth: false },
  { label: "Start Interview", path: "/interview", icon: HiOutlineMicrophone, requiresAuth: true },
];

const ANALYTICS_NAV = [
  { label: "Interview History", path: "/history", icon: HiOutlineClock, requiresAuth: true },
  { label: "Credits & Plans", path: "/pricing", icon: HiOutlineCreditCard, requiresAuth: false },
];

function getBreadcrumbTitle(pathname) {
  if (pathname === "/") return "Overview";
  if (pathname.startsWith("/interview")) return "Unified Technical Interview";
  if (pathname.startsWith("/history")) return "Interview History";
  if (pathname.startsWith("/report")) return "Interview Report";
  if (pathname.startsWith("/pricing")) return "Credits & Plans";
  return "Workspace";
}

function NavGroup({ label, items, isMobile, isItemActive, onNavClick }) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <ul className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.path);
          return (
            <li key={item.path}>
              <button
                type="button"
                onClick={() => onNavClick(item)}
                className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                  active
                    ? "text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#1E293B] dark:hover:text-slate-50"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={isMobile ? "mobile-nav-pill" : "desktop-nav-pill"}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-indigo-50/90 border border-indigo-200/80 dark:bg-indigo-500/15 dark:border-indigo-400/30"
                  />
                )}
                <Icon
                  size={18}
                  className={`relative z-10 shrink-0 transition-colors duration-150 ${
                    active
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-slate-400 group-hover:text-slate-600 dark:text-slate-400 dark:group-hover:text-slate-200"
                  }`}
                />
                <span className="relative z-10 truncate">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SidebarContent({
  isMobile = false,
  userData,
  isItemActive,
  onNavigateHome,
  onNavClick,
  onCloseMobile,
  onManageCredits,
  onSignIn,
}) {
  return (
    <div className="saas-sidebar flex h-full flex-col border-r">
      {/* Brand Lockup */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 dark:border-[#293548] shrink-0">
        <button
          type="button"
          onClick={onNavigateHome}
          className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111827] text-white dark:bg-indigo-500 dark:text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
            <BsRobot size={17} />
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Interview<span className="text-indigo-600 dark:text-indigo-400">IQ</span>
          </span>
        </button>

        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#1E293B] dark:hover:text-slate-50"
          >
            <HiOutlineX size={20} />
          </button>
        )}
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <NavGroup
          label="Workspace"
          items={PRIMARY_NAV}
          isMobile={isMobile}
          isItemActive={isItemActive}
          onNavClick={onNavClick}
        />

        <div className="border-t border-slate-200/80 dark:border-[#293548] pt-5">
          <NavGroup
            label="Records & Account"
            items={ANALYTICS_NAV}
            isMobile={isMobile}
            isItemActive={isItemActive}
            onNavClick={onNavClick}
          />
        </div>
      </nav>

      {/* Bottom Credits & Account Summary */}
      <div className="border-t border-slate-200 dark:border-[#293548] p-4 space-y-3 shrink-0 bg-slate-50/50 dark:bg-[#0B1120]/50">
        <div className="rounded-xl bg-white border border-slate-200 dark:bg-[#151F32] dark:border-[#293548] p-3.5 shadow-2xs">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Available credits
            </span>
            <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-50">
              {userData?.credits ?? 0}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            50 credits per full AI interview session
          </p>
          <button
            type="button"
            onClick={onManageCredits}
            className="btn-secondary mt-3 w-full rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap"
          >
            Manage credits
          </button>
        </div>

        {!userData && (
          <button
            type="button"
            onClick={onSignIn}
            className="btn-primary w-full rounded-lg px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap"
          >
            Sign in to save progress
          </button>
        )}
      </div>
    </div>
  );
}

function AppLayout({ children, showFooter = true, title }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const pageTitle = title || getBreadcrumbTitle(location.pathname);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleNavClick = (item) => {
    setMobileMenuOpen(false);
    if (item.requiresAuth && !userData) {
      setShowAuth(true);
      return;
    }
    navigate(item.path);
  };

  const isItemActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/history") {
      return location.pathname.startsWith("/history") || location.pathname.startsWith("/report");
    }
    return location.pathname.startsWith(path);
  };

  const sidebarProps = {
    userData,
    isItemActive,
    onNavigateHome: () => {
      setMobileMenuOpen(false);
      navigate("/");
    },
    onNavClick: handleNavClick,
    onCloseMobile: () => setMobileMenuOpen(false),
    onManageCredits: () => {
      setMobileMenuOpen(false);
      navigate("/pricing");
    },
    onSignIn: () => {
      setMobileMenuOpen(false);
      setShowAuth(true);
    },
  };

  return (
    <div className="saas-canvas min-h-screen flex text-slate-900 dark:text-slate-50">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-2xl"
            >
              <SidebarContent {...sidebarProps} isMobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="relative z-10 flex min-h-screen flex-1 flex-col lg:pl-64 min-w-0">
        <Navbar
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAuth={() => setShowAuth(true)}
        />

        <main className="flex-1 w-full">
          {children}
        </main>

        {showFooter && <Footer />}
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </div>
  );
}

export default AppLayout;
