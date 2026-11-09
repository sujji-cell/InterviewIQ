import Navbar from '../components/Navbar.jsx'
import { motion } from 'motion/react'
import { useSelector } from 'react-redux'
import {
  BsRobot,
  BsMic,
  BsClock,
  BsBarChart,
  BsFileEarmarkText
} from 'react-icons/bs'
import { IoSparkles } from 'react-icons/io5'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import AuthModel from '../components/AuthModel'
import evalImg from "../assets/ai-ans.png";
import resumeImg from "../assets/resume.png";
import pdfImg from "../assets/pdf.png";
import analyticsImg from "../assets/history.png";
import hrImg from "../assets/HR.png";
import technicalImg from "../assets/tech.png";
import confidenceImg from "../assets/confi.png";
import creditsImg from "../assets/credit.png";

function Home() {
  const { userData } = useSelector((state) => state.user);
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate()

  const features = [
    {
      image: evalImg,
      icon: <BsBarChart size={20} />,
      title: "AI Answer Evaluation",
      desc: "Scores communication, technical accuracy and confidence."
    },
    {
      image: resumeImg,
      icon: <BsFileEarmarkText size={20} />,
      title: "Resume Based Interview",
      desc: "Project-specific questions based on uploaded resume."
    },
    {
      image: pdfImg,
      icon: <BsFileEarmarkText size={20} />,
      title: "Downloadable PDF Report",
      desc: "Detailed strengths, weaknesses and improvement insights."
    },
    {
      image: analyticsImg,
      icon: <BsBarChart size={20} />,
      title: "History & Analytics",
      desc: "Track progress with performance graphs and analysis."
    }
  ];

  const interviewModes = [
    {
      image: hrImg,
      title: "HR Interview Mode",
      desc: "Behavioral and communication based evaluation."
    },
    {
      image: technicalImg,
      title: "Technical Mode",
      desc: "Deep technical questioning based on selected role."
    },
    {
      image: confidenceImg,
      title: "Confidence Detection",
      desc: "Basic tone and voice analysis insights."
    },
    {
      image: creditsImg,
      title: "Credits System",
      desc: "Unlock premium interview sessions easily."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <section className="rounded-3xl border border-slate-200 bg-white px-6 py-12 shadow-sm sm:px-10 sm:py-16 lg:px-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm">
              <IoSparkles size={17} />
              AI-powered smart interviewer
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mt-7 text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl"
            >
              Practice interviews with AI
              <span className="mt-3 block text-emerald-600">Get ready for what’s next.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg"
            >
              Role-based mock interviews with smart follow-ups, adaptive difficulty,
              and real-time performance evaluation.
            </motion.p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <motion.button
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true)
                    return;
                  }
                  navigate("/interview")
                }}
                className="rounded-full bg-slate-900 px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-slate-800"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
              >
                Start Interview
              </motion.button>

              <motion.button
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true)
                    return;
                  }
                  navigate("/history")
                }}
                className="rounded-full border border-slate-300 bg-white px-7 py-3 font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
              >
                View History
              </motion.button>
            </div>
          </div>

          <div className="mt-16 grid gap-7 px-2 md:grid-cols-3 md:gap-6">
            {[
              {
                icon: <BsRobot size={22} />,
                step: "STEP 1",
                title: "Role & Experience Selection",
                desc: "AI adjusts difficulty based on selected job role."
              },
              {
                icon: <BsMic size={22} />,
                step: "STEP 2",
                title: "Smart voice interview",
                desc: "Dynamic follow-up questions based on your answers."
              },
              {
                icon: <BsClock size={22} />,
                step: "STEP 3",
                title: "Timer Based Simulation",
                desc: "Real interview pressure with time tracking."
              }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                whileHover={{ rotate: 0, scale: 1.03, y: -4 }}
                className={`relative mt-6 rounded-3xl border border-emerald-100 bg-white px-5 pb-7 pt-12 text-center shadow-[0_14px_30px_rgba(15,23,42,0.08)] transition-all duration-300 hover:border-emerald-300 hover:shadow-[0_20px_36px_rgba(15,23,42,0.12)] ${
                  index === 0 ? "md:rotate-[-3deg]" : ""
                } ${
                  index === 1 ? "md:rotate-[2deg] md:-mt-1" : ""
                } ${
                  index === 2 ? "md:rotate-[-2deg]" : ""
                }`}
              >
                <div className="absolute -top-6 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-2xl border-2 border-emerald-500 bg-white text-emerald-600 shadow-[0_8px_16px_rgba(15,23,42,0.12)]">
                  {item.icon}
                </div>
                <div className="text-xs font-semibold tracking-widest text-emerald-700">
                  {item.step}
                </div>
                <h2 className="mt-2 text-base font-semibold leading-6 text-slate-900">{item.title}</h2>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-slate-500">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              Advanced AI <span className="text-emerald-600">capabilities</span>
            </motion.h2>
            <p className="mt-4 leading-7 text-slate-600">
              Tools to help you prepare, reflect, and improve with every practice session.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {features.map((item, index) => (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                whileHover={{ y: -3 }}
                className="flex flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md sm:flex-row sm:p-8"
              >
                <div className="flex h-40 w-full shrink-0 items-center justify-center rounded-xl bg-slate-50 sm:h-36 sm:w-2/5">
                  <img
                    src={item.image}
                    alt=""
                    className="h-full max-h-36 w-full object-contain p-3"
                  />
                </div>
                <div className="w-full">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    {item.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.desc}</p>
                </div>
              </motion.article>
            ))}
          </div>

        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              Multiple Interview <span className="text-emerald-600">Modes</span>
            </motion.h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {interviewModes.map((item, index) => (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                whileHover={{ y: -3 }}
                className="flex min-h-36 items-center justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-7"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{item.desc}</p>
                </div>
                <img
                  src={item.image}
                  alt=""
                  className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24"
                />
              </motion.article>
            ))}
          </div>
        </section>
      </main>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
        <Footer/>
    </div>
  )
}

export default Home
