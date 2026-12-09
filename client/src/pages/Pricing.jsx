import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { BsCheck2, BsCoin, BsArrowRight } from "react-icons/bs";
import AppLayout from "../components/AppLayout.jsx";
import AuthModel from "../components/AuthModel.jsx";

const CREDIT_PACKS = [
  {
    id: "starter",
    name: "Starter",
    audience: "For first-time interview prep",
    price: "$0",
    cadence: "Included on sign-up",
    credits: 100,
    sessions: "2 full AI sessions",
    highlighted: false,
    cta: "Start practicing",
    features: [
      "100 starter credits included",
      "5 adaptive questions per session",
      "PDF resume parsing & extraction",
      "Downloadable PDF score report",
    ],
  },
  {
    id: "pro",
    name: "Pro Prep",
    audience: "For active job seekers",
    price: "$19",
    cadence: "One-time credit pack",
    credits: 500,
    sessions: "10 full AI sessions",
    highlighted: true,
    cta: "Select Pro Prep",
    features: [
      "500 credits — never expire",
      "Technical & HR interview tracks",
      "Voice transcription & AI speech",
      "Full session history & trend charts",
    ],
  },
  {
    id: "sprint",
    name: "Career Sprint",
    audience: "For intensive interview loops",
    price: "$45",
    cadence: "One-time credit pack",
    credits: 1500,
    sessions: "30 full AI sessions",
    highlighted: false,
    cta: "Select Career Sprint",
    features: [
      "1,500 credits — lowest per-session cost",
      "Unlimited resume re-analysis",
      "Complete question-level scoring rubrics",
      "Exportable PDF reports for every loop",
    ],
  },
];

const COMPARISON_ROWS = [
  {
    metric: "Included credits",
    starter: "100 credits",
    pro: "500 credits",
    sprint: "1,500 credits",
  },
  {
    metric: "Full mock interviews (50 cr each)",
    starter: "2 sessions",
    pro: "10 sessions",
    sprint: "30 sessions",
  },
  {
    metric: "Questions per session",
    starter: "5 (Easy to Hard)",
    pro: "5 (Easy to Hard)",
    sprint: "5 (Easy to Hard)",
  },
  {
    metric: "Resume PDF analysis",
    starter: "Included",
    pro: "Included",
    sprint: "Included",
  },
  {
    metric: "Scoring dimensions",
    starter: "3 (Conf, Comm, Acc)",
    pro: "3 (Conf, Comm, Acc)",
    sprint: "3 (Conf, Comm, Acc)",
  },
  {
    metric: "PDF report export",
    starter: "Included",
    pro: "Included",
    sprint: "Included",
  },
];

function Pricing() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [selectedPack, setSelectedPack] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  const handleSelectPack = (pack) => {
    if (pack.id === "starter") {
      if (!userData) {
        setShowAuth(true);
        return;
      }
      navigate("/interview");
      return;
    }
    setSelectedPack(pack);
  };

  return (
    <AppLayout title="Credits & Plans">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-10">
        {/* Header + Current Balance */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl text-balance">
              Simple, transparent credit packs
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Pay only for the interview sessions you run. Every complete unified interview session with Verbal AI, DSA Coding, Technical Quiz, and PDF reporting uses 50 credits.
            </p>
          </div>

          <div className="saas-card flex items-center gap-4 rounded-xl px-5 py-3.5 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30">
              <BsCoin size={19} />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Your current balance
              </p>
              <p className="font-mono-tabular text-xl font-bold text-slate-950 dark:text-slate-50">
                {userData?.credits ?? 0}{" "}
                <span className="font-sans text-xs font-normal text-slate-500 dark:text-slate-400">
                  credits
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Selection confirmation banner */}
        {selectedPack && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="saas-card flex flex-col gap-3 rounded-xl border-indigo-200 bg-indigo-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-indigo-500/35 dark:bg-indigo-500/10"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {selectedPack.name} selected ({selectedPack.credits} credits · {selectedPack.price})
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Online checkout is not connected in this preview environment yet. You can continue running sessions with your available starter credits right away.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true);
                  } else {
                    navigate("/interview");
                  }
                }}
                className="btn-primary rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
              >
                Go to Studio
              </button>
              <button
                type="button"
                onClick={() => setSelectedPack(null)}
                className="btn-secondary rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}

        {/* 3-Column Pricing Grid */}
        <div className="grid gap-5 lg:grid-cols-3">
          {CREDIT_PACKS.map((pack, index) => (
            <motion.div
              key={pack.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`saas-card saas-card-interactive flex flex-col justify-between rounded-2xl p-6 sm:p-7 ${
                pack.highlighted
                  ? "ring-1 ring-indigo-500/35 border-indigo-300 dark:ring-indigo-400/40 dark:border-indigo-500/50"
                  : ""
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                    {pack.name}
                  </h2>
                  {pack.highlighted && (
                    <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                      Most popular
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{pack.audience}</p>

                <div className="mt-6 flex items-baseline gap-2 border-b border-slate-100 dark:border-slate-800 pb-6">
                  <span className="font-mono-tabular text-4xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
                    {pack.price}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    / {pack.cadence}
                  </span>
                </div>

                <p className="mt-5 font-mono-tabular text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                  {pack.credits} credits · {pack.sessions}
                </p>

                <ul className="mt-4 space-y-3">
                  {pack.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <BsCheck2
                        size={16}
                        className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPack(pack)}
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold whitespace-nowrap ${
                  pack.highlighted ? "btn-accent" : "btn-primary"
                }`}
              >
                {pack.cta}
                <BsArrowRight size={15} />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Concrete Comparison Matrix */}
        <section className="saas-card overflow-hidden rounded-2xl">
          <div className="border-b border-slate-200/80 dark:border-slate-800 px-6 py-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Credit pack comparison
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <th className="px-6 py-3.5">Specification</th>
                  <th className="px-6 py-3.5 text-right">Starter</th>
                  <th className="px-6 py-3.5 text-right text-indigo-700 dark:text-indigo-400">
                    Pro Prep
                  </th>
                  <th className="px-6 py-3.5 text-right">Career Sprint</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.metric}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                      {row.metric}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-tabular text-xs text-slate-600 dark:text-slate-400">
                      {row.starter}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-tabular text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {row.pro}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-tabular text-xs text-slate-600 dark:text-slate-400">
                      {row.sprint}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </AppLayout>
  );
}

export default Pricing;