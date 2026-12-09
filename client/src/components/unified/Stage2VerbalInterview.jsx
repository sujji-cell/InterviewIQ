import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { BsArrowRight, BsCheckCircle } from "react-icons/bs";
import maleVideo from "../../assets/videos/male-ai.mp4";
import femaleVideo from "../../assets/videos/female-ai.mp4";
import Timer from "../timer.jsx";
import { ServerUrl } from "../../App.jsx";

function Stage2VerbalInterview({ session, userName, onSessionUpdated }) {
  const verbal = session?.verbalInterview || {};
  const [questions, setQuestions] = useState(verbal.questions || []);

  // Restore exact question index on page refresh
  const initialIndex = (() => {
    const saved = Number(verbal.currentQuestionIndex || 0);
    if (saved >= 0 && saved < (verbal.questions || []).length) return saved;
    const firstUnanswered = (verbal.questions || []).findIndex((q) => !q.evaluated);
    return firstUnanswered >= 0 ? firstUnanswered : 0;
  })();

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const currentQuestion = questions[currentIndex];

  // Skip intro automatically if user already answered at least one question (resuming/refreshing)
  const alreadyStarted = questions.some((q) => q.evaluated);
  const [isIntroPhase, setIsIntroPhase] = useState(!alreadyStarted);
  const [isMicOn, setIsMicOn] = useState(true);
  const recognitionRef = useRef(null);

  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [answer, setAnswer] = useState(currentQuestion?.answer || "");
  const [feedback, setFeedback] = useState(
    currentQuestion?.evaluated ? currentQuestion.feedback || "" : ""
  );
  const [lastScore, setLastScore] = useState(
    currentQuestion?.evaluated ? currentQuestion.score : null
  );
  const [submitError, setSubmitError] = useState("");

  const [timeLeft, setTimeLeft] = useState(currentQuestion?.timeLimit || 60);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");
  const videoRef = useRef(null);

  // Load browser speech synthesis voices
  useEffect(() => {
    const loadVoices = () => {
      if (!window.speechSynthesis) return;
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      const femaleVoice = voices.find(
        (v) =>
          v.name.toLowerCase().includes("zira") ||
          v.name.toLowerCase().includes("samantha") ||
          v.name.toLowerCase().includes("female")
      );
      if (femaleVoice) {
        setSelectedVoice(femaleVoice);
        setVoiceGender("female");
        return;
      }

      const maleVoice = voices.find(
        (v) =>
          v.name.toLowerCase().includes("david") ||
          v.name.toLowerCase().includes("mark") ||
          v.name.toLowerCase().includes("male")
      );
      if (maleVoice) {
        setSelectedVoice(maleVoice);
        setVoiceGender("male");
        return;
      }

      setSelectedVoice(voices[0]);
      setVoiceGender("female");
    };

    loadVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;

  const startMic = () => {
    if (recognitionRef.current && !isAIPlaying) {
      try {
        recognitionRef.current.start();
      } catch {
        // Ignore already-started errors
      }
    }
  };

  const stopMic = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped errors
      }
    }
  };

  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !selectedVoice) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = selectedVoice;
      utterance.rate = 0.94;
      utterance.pitch = 1.04;
      setSubtitle(text);

      utterance.onstart = () => {
        setIsAIPlaying(true);
        stopMic();
        videoRef.current?.play()?.catch(() => {});
      };

      utterance.onend = () => {
        videoRef.current?.pause();
        if (videoRef.current) videoRef.current.currentTime = 0;
        setIsAIPlaying(false);
        if (isMicOn) startMic();
        setTimeout(() => {
          setSubtitle("");
          resolve();
        }, 250);
      };

      utterance.onerror = () => {
        setIsAIPlaying(false);
        videoRef.current?.pause();
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  };

  // Intro & question speech
  useEffect(() => {
    if (!selectedVoice) return;
    let active = true;

    const run = async () => {
      if (isIntroPhase) {
        await speakText(
          `Hi ${userName || "there"}, welcome to your ${session.targetRole} interview. Let's start with a few questions based on your resume.`
        );
        if (!active) return;
        setTimeLeft(questions[0]?.timeLimit || 60);
        setIsIntroPhase(false);
      } else if (currentQuestion && !currentQuestion.evaluated) {
        await new Promise((r) => setTimeout(r, 450));
        if (!active) return;
        await speakText(currentQuestion.question);
        if (active && isMicOn) startMic();
      }
    };

    run();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVoice, isIntroPhase, currentIndex]);

  // Countdown timer
  useEffect(() => {
    if (isIntroPhase || !currentQuestion || isSubmitting || feedback) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isIntroPhase, currentIndex, isSubmitting, feedback, currentQuestion]);

  // Speech recognition setup
  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) return;
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
        recognition.abort();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const toggleMic = () => {
    if (isMicOn) stopMic();
    else startMic();
    setIsMicOn((prev) => !prev);
  };

  const submitAnswer = async () => {
    if (isSubmitting || !currentQuestion) return;
    stopMic();
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const res = await axios.post(
        `${ServerUrl}/api/unified-interview/${session._id}/verbal/submit-answer`,
        {
          questionIndex: currentIndex,
          answer,
          timeTaken: Math.max(0, (currentQuestion.timeLimit || 60) - timeLeft),
        },
        { withCredentials: true }
      );

      const evaluatedQ = res.data?.question;
      const evalObj = res.data?.evaluation;

      setQuestions((prev) =>
        prev.map((q, idx) => (idx === currentIndex ? { ...q, ...evaluatedQ } : q))
      );
      setFeedback(evalObj?.feedback || "Response recorded.");
      setLastScore(evalObj?.score ?? null);
      if (evalObj?.feedback) {
        speakText(evalObj.feedback);
      }
    } catch (error) {
      setSubmitError(
        error.response?.data?.message || "Failed to evaluate response. Please try submitting again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextOrTransition = async () => {
    window.speechSynthesis?.cancel();
    setSubmitError("");

    if (currentIndex + 1 >= questions.length) {
      // Automatically complete verbal stage and transition directly to Stage 3: DSA Coding Challenge
      setIsCompleting(true);
      stopMic();
      try {
        const res = await axios.post(
          `${ServerUrl}/api/unified-interview/${session._id}/verbal/complete`,
          {},
          { withCredentials: true }
        );
        if (res.data?.session) {
          onSessionUpdated(res.data.session);
        }
      } catch (err) {
        setSubmitError(
          err.response?.data?.message || "Could not transition to DSA stage. Please retry."
        );
        setIsCompleting(false);
      }
      return;
    }

    const nextIdx = currentIndex + 1;
    const nextQ = questions[nextIdx];

    // Persist index on backend so page refresh lands on the exact next question
    axios
      .post(
        `${ServerUrl}/api/unified-interview/${session._id}/verbal/advance`,
        { nextIndex: nextIdx },
        { withCredentials: true }
      )
      .catch(() => {});

    setCurrentIndex(nextIdx);
    setAnswer(nextQ?.answer || "");
    setFeedback(nextQ?.evaluated ? nextQ.feedback || "" : "");
    setLastScore(nextQ?.evaluated ? nextQ.score : null);
    setTimeLeft(nextQ?.timeLimit || 90);
  };

  // Auto-submit when countdown hits 0
  useEffect(() => {
    if (isIntroPhase || !currentQuestion) return;
    if (timeLeft === 0 && !isSubmitting && !feedback) {
      const id = setTimeout(() => submitAnswer(), 0);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
      window.speechSynthesis?.cancel();
    };
  }, []);

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const progressPercent = questions.length
    ? Math.round(((currentIndex + 1) / questions.length) * 100)
    : 0;

  return (
    <div className="saas-card overflow-hidden rounded-2xl grid lg:grid-cols-12">
      {/* Left Interviewer & Timer Column */}
      <div className="border-b border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#0F172A]/85 p-5 sm:p-6 lg:col-span-4 lg:border-b-0 lg:border-r flex flex-col gap-5">
        <div className="relative overflow-hidden rounded-xl bg-slate-950 border border-slate-200/80 dark:border-[#293548] aspect-[4/3]">
          <video
            src={videoSource}
            key={videoSource}
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover"
          />

          <AnimatePresence>
            {subtitle && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-transparent px-4 pb-3.5 pt-10"
              >
                <p className="text-xs leading-5 font-medium text-white text-center">
                  {subtitle}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white dark:border-[#293548] dark:bg-[#151F32] p-5 space-y-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              Interviewer status
            </span>
            <span
              className={`font-semibold ${
                isAIPlaying
                  ? "text-indigo-700 dark:text-indigo-400"
                  : isIntroPhase
                  ? "text-slate-600 dark:text-slate-300"
                  : "text-slate-900 dark:text-slate-100"
              }`}
            >
              {isAIPlaying
                ? "AI speaking"
                : isIntroPhase
                ? "Starting stage"
                : isMicOn
                ? "Listening"
                : "Mic muted"}
            </span>
          </div>

          <div className="border-t border-slate-100 dark:border-[#293548] pt-5 flex justify-center">
            <Timer timeLeft={timeLeft} totalTime={currentQuestion?.timeLimit || 60} />
          </div>

          <div className="border-t border-slate-100 dark:border-[#293548] pt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Verbal progress</span>
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                {currentIndex + 1} / {questions.length}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#1E293B]">
              <div
                className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {isIntroPhase && (
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              setTimeLeft(questions[0]?.timeLimit || 60);
              setIsIntroPhase(false);
            }}
            className="btn-secondary w-full rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            Skip introduction
          </button>
        )}
      </div>

      {/* Right Question & Answer Workspace */}
      <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-8 bg-white dark:bg-[#151F32] min-h-[540px]">
        <div className="space-y-5 flex-1 flex flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 dark:border-[#293548] pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                Stage 2 · Resume-Based Verbal Interview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tailored for {session.targetRole} · {session.experienceLevel}
              </p>
            </div>
            {!isIntroPhase && currentQuestion && (
              <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                Question {currentIndex + 1} of {questions.length} ·{" "}
                <span className="capitalize font-semibold text-slate-700 dark:text-slate-200">
                  {currentQuestion.difficulty || "medium"}
                </span>{" "}
                · {currentQuestion.timeLimit || 60}s limit
              </p>
            )}
          </div>

          {!isIntroPhase && currentQuestion ? (
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/75 p-5"
            >
              <p className="text-base sm:text-lg font-semibold leading-7 text-slate-900 dark:text-slate-50">
                {currentQuestion.question}
              </p>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#293548] dark:bg-[#1E293B]/75 p-5">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                The AI interviewer is introducing Stage 2. Your first question will appear momentarily.
              </p>
            </div>
          )}

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="unified-verbal-answer"
                className="text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Your response (voice or typed)
              </label>
              <span className="font-mono-tabular text-xs text-slate-400 dark:text-slate-400">
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>
            </div>
            <textarea
              id="unified-verbal-answer"
              onChange={(e) => setAnswer(e.target.value)}
              value={answer}
              disabled={Boolean(feedback)}
              placeholder="Speak with your microphone or type a structured technical response here..."
              className="saas-input flex-1 min-h-[190px] w-full rounded-xl p-4 text-sm leading-6 resize-none disabled:bg-slate-50 disabled:text-slate-600 dark:disabled:bg-[#0F172A]/60 dark:disabled:text-slate-400"
            />
          </div>

          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
            >
              {submitError}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#293548]">
          {!feedback ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={toggleMic}
                aria-label={isMicOn ? "Mute microphone" : "Enable microphone"}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap ${
                  isMicOn
                    ? "btn-primary"
                    : "btn-secondary"
                }`}
              >
                {isMicOn ? <FaMicrophone size={15} /> : <FaMicrophoneSlash size={15} />}
                <span>{isMicOn ? "Mic active" : "Mic muted"}</span>
              </button>

              <button
                type="button"
                onClick={submitAnswer}
                disabled={isSubmitting || isIntroPhase}
                className="btn-accent flex-1 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50 whitespace-nowrap"
              >
                {isSubmitting ? "Evaluating response..." : "Submit Answer"}
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-indigo-200 bg-indigo-50/60 dark:border-indigo-500/30 dark:bg-indigo-500/10 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <BsCheckCircle size={18} className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <p className="text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                      Interviewer feedback
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-800 dark:text-slate-200">
                      {feedback}
                    </p>
                  </div>
                </div>
                {lastScore !== null && (
                  <span className="font-mono-tabular text-xs font-bold text-indigo-700 bg-white border border-indigo-200 dark:text-indigo-200 dark:bg-[#0F172A] dark:border-indigo-500/35 rounded-lg px-2.5 py-1 shrink-0">
                    {lastScore}/10
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleNextOrTransition}
                disabled={isCompleting}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60 whitespace-nowrap"
              >
                <span>
                  {isCompleting
                    ? "Transitioning to Stage 3: DSA Coding Challenge..."
                    : currentIndex + 1 >= questions.length
                    ? "Continue to Stage 3: DSA Coding Challenge"
                    : "Next Question"}
                </span>
                {!isCompleting && <BsArrowRight size={16} />}
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Stage2VerbalInterview;
