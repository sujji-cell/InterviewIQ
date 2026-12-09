import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { BsArrowRight, BsCheckCircle } from "react-icons/bs";
import maleVideo from "../assets/videos/male-ai.mp4";
import femaleVideo from "../assets/videos/female-ai.mp4";
import Timer from "./timer.jsx";
import { ServerUrl } from "../App.jsx";

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions = [], userName } = interviewData || {};

  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const recognitionRef = useRef(null);

  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitError, setSubmitError] = useState("");

  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 60);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");

  const videoRef = useRef(null);
  const currentQuestion = questions[currentIndex];

  // LOAD AVAILABLE VOICES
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
        // Ignore already-started recognition errors
      }
    }
  };

  const stopMic = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition errors
      }
    }
  };

  // AI SPEECH FUNCTION
  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !selectedVoice) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      const humanText = text.replace(/,/g, ", ... ").replace(/\./g, ". ... ");
      const utterance = new SpeechSynthesisUtterance(humanText);

      utterance.voice = selectedVoice;
      utterance.rate = 0.92;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      setSubtitle(text);

      utterance.onstart = () => {
        setIsAIPlaying(true);
        stopMic();
        videoRef.current?.play()?.catch(() => {});
      };

      utterance.onend = () => {
        videoRef.current?.pause();
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
        }
        setIsAIPlaying(false);
        if (isMicOn) {
          startMic();
        }
        setTimeout(() => {
          setSubtitle("");
          resolve();
        }, 300);
      };

      utterance.onerror = () => {
        setIsAIPlaying(false);
        videoRef.current?.pause();
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  };

  // INTRODUCTION AND QUESTION SPEAKING
  useEffect(() => {
    if (!selectedVoice) return;

    const runIntro = async () => {
      if (isIntroPhase) {
        await speakText(
          `Hi ${userName || "there"}, it's great to meet you today. I hope you're feeling confident and ready.`
        );
        await speakText(
          "I'll ask you a few questions. Just answer naturally, and take your time. Let's begin."
        );
        setTimeLeft(questions[0]?.timeLimit || 60);
        setIsIntroPhase(false);
      } else if (currentQuestion) {
        await new Promise((r) => setTimeout(r, 700));
        if (currentIndex === questions.length - 1) {
          await speakText("Alright, this one might be a bit more challenging.");
        }
        await speakText(currentQuestion.question);
        if (isMicOn) {
          startMic();
        }
      }
    };

    runIntro();
  }, [selectedVoice, isIntroPhase, currentIndex]);

  // QUESTION TIMER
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

  // SPEECH RECOGNITION SETUP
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
    if (isMicOn) {
      stopMic();
    } else {
      startMic();
    }
    setIsMicOn((prev) => !prev);
  };

  // SUBMIT ANSWER
  const submitAnswer = async () => {
    if (isSubmitting || !currentQuestion) return;

    stopMic();
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/submit-answer`,
        {
          interviewId,
          questionIndex: currentIndex,
          answer,
          timeTaken: (currentQuestion.timeLimit || 60) - timeLeft,
        },
        { withCredentials: true }
      );

      setFeedback(result.data.feedback);
      speakText(result.data.feedback);
    } catch (error) {
      console.error(error);
      setSubmitError(
        error.response?.data?.message || "Failed to evaluate answer. Please try submitting again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // FINISH INTERVIEW
  const finishInterview = async () => {
    stopMic();
    setIsMicOn(false);
    setIsFinishing(true);
    setSubmitError("");

    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/finish`,
        { interviewId },
        { withCredentials: true }
      );
      onFinish(result.data);
    } catch (error) {
      console.error(error);
      setSubmitError("Could not finalize the interview report. Please try again.");
      setIsFinishing(false);
    }
  };

  // MOVE TO NEXT QUESTION
  const handleNext = async () => {
    setAnswer("");
    setFeedback("");
    setSubmitError("");

    if (currentIndex + 1 >= questions.length) {
      finishInterview();
      return;
    }

    await speakText("Alright, let's move to the next question.");
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    setTimeLeft(questions[nextIdx]?.timeLimit || 60);

    setTimeout(() => {
      if (isMicOn) startMic();
    }, 450);
  };

  // AUTOMATIC SUBMISSION WHEN TIMER ENDS
  useEffect(() => {
    if (isIntroPhase || !currentQuestion) return;
    if (timeLeft === 0 && !isSubmitting && !feedback) {
      const timeoutId = setTimeout(() => {
        submitAnswer();
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [timeLeft]);

  // CLEANUP WHEN COMPONENT UNMOUNTS
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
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
      <div className="border-b border-slate-200/80 bg-slate-50/70 p-5 sm:p-6 lg:col-span-4 lg:border-b-0 lg:border-r flex flex-col gap-5">
        {/* Video Presenter Container */}
        <div className="relative overflow-hidden rounded-xl bg-slate-950 border border-slate-200/80 aspect-[4/3]">
          <video
            src={videoSource}
            key={videoSource}
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover"
          />

          {/* Measured scrim for live subtitle caption */}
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

        {/* Status & Timer Card */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">Session state</span>
            <span
              className={`font-semibold ${
                isAIPlaying
                  ? "text-indigo-700"
                  : isIntroPhase
                  ? "text-slate-600"
                  : "text-slate-900"
              }`}
            >
              {isAIPlaying
                ? "AI speaking"
                : isIntroPhase
                ? "Starting session"
                : isMicOn
                ? "Listening"
                : "Mic muted"}
            </span>
          </div>

          <div className="border-t border-slate-100 pt-5 flex justify-center">
            <Timer
              timeLeft={timeLeft}
              totalTime={currentQuestion?.timeLimit || 60}
            />
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Question progress</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {currentIndex + 1} / {questions.length}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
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
      <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-8 bg-white min-h-[540px]">
        <div className="space-y-5 flex-1 flex flex-col">
          {/* Header */}
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Live Interview Studio
            </h2>
            {!isIntroPhase && currentQuestion && (
              <p className="font-mono-tabular text-xs text-slate-500">
                Question {currentIndex + 1} of {questions.length}{" "}
                <span aria-hidden="true">·</span>{" "}
                <span className="capitalize">
                  {currentQuestion.difficulty || "standard"}
                </span>{" "}
                <span aria-hidden="true">·</span> {currentQuestion.timeLimit || 60}s limit
              </p>
            )}
          </div>

          {/* Prompt Display */}
          {!isIntroPhase && currentQuestion ? (
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5"
            >
              <p className="text-base sm:text-lg font-semibold leading-7 text-slate-900">
                {currentQuestion.question}
              </p>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5">
              <p className="text-sm font-medium text-slate-600">
                The interviewer is introducing the session. Your first question will appear momentarily.
              </p>
            </div>
          )}

          {/* Answer Textarea */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="candidate-answer"
                className="text-xs font-semibold text-slate-700"
              >
                Your response
              </label>
              <span className="font-mono-tabular text-xs text-slate-400">
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>
            </div>
            <textarea
              id="candidate-answer"
              onChange={(e) => setAnswer(e.target.value)}
              value={answer}
              disabled={Boolean(feedback)}
              placeholder="Speak with your microphone or type a structured response here..."
              className="saas-input flex-1 min-h-[190px] w-full rounded-xl p-4 text-sm leading-6 resize-none disabled:bg-slate-50 disabled:text-slate-600"
            />
          </div>

          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              {submitError}
            </div>
          )}
        </div>

        {/* Bottom Action Bar / Feedback Reveal */}
        <div className="mt-6 pt-4 border-t border-slate-100">
          {!feedback ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={toggleMic}
                aria-label={isMicOn ? "Mute microphone" : "Enable microphone"}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap ${
                  isMicOn
                    ? "bg-[#111827] text-white hover:bg-[#1E293B]"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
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
              className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <BsCheckCircle size={18} className="mt-0.5 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold text-indigo-800">
                    Interviewer feedback
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-800">
                    {feedback}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={isFinishing}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60 whitespace-nowrap"
              >
                <span>
                  {isFinishing
                    ? "Generating report..."
                    : currentIndex + 1 >= questions.length
                    ? "Finish & View Report"
                    : "Next Question"}
                </span>
                {!isFinishing && <BsArrowRight size={16} />}
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Step2Interview;