import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import AppLayout from "../components/AppLayout.jsx";
import UnifiedProgressStepper from "../components/unified/UnifiedProgressStepper.jsx";
import Stage0Configure from "../components/unified/Stage0Configure.jsx";
import Stage1ResumeSummary from "../components/unified/Stage1ResumeSummary.jsx";
import Stage2VerbalInterview from "../components/unified/Stage2VerbalInterview.jsx";
import Stage3DsaChallenge from "../components/unified/Stage3DsaChallenge.jsx";
import Stage4TechnicalQuiz from "../components/unified/Stage4TechnicalQuiz.jsx";
import Stage5FinalReport from "../components/unified/Stage5FinalReport.jsx";
import { ServerUrl } from "../App.jsx";

const STAGE_TITLES = {
  configure: "Start Unified Interview",
  resume_analysis: "01 · Resume Analysis",
  verbal_interview: "02 · Verbal Interview",
  dsa_assessment: "03 · DSA Coding Challenge",
  technical_quiz: "04 · Technical Knowledge Quiz",
  final_report: "05 · Consolidated AI Report",
};

function UnifiedInterviewPage() {
  const { id: sessionId } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const [session, setSession] = useState(null);
  const [supportedRoles, setSupportedRoles] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [errorMsg, setErrorMsg] = useState("");

  // Load supported roles & active incomplete session when on /interview setup route
  useEffect(() => {
    let cancelled = false;

    const loadMeta = async () => {
      try {
        const rolesRes = await axios.get(`${ServerUrl}/api/quiz/roles`);
        if (!cancelled && Array.isArray(rolesRes.data?.roles)) {
          setSupportedRoles(rolesRes.data.roles);
        }
      } catch {
        // Fallback roles handled inside Stage0Configure
      }

      if (!sessionId && userData) {
        try {
          const dashRes = await axios.get(`${ServerUrl}/api/unified-interview/dashboard`, {
            withCredentials: true,
          });
          if (!cancelled) {
            setActiveSession(dashRes.data?.activeSession || null);
          }
        } catch {
          // Ignore
        }
      }
    };

    loadMeta();
    return () => {
      cancelled = true;
    };
  }, [sessionId, userData]);

  // Restore exact interview session & stage on URL load or page refresh (0 credits)
  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;
    const loadSession = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await axios.get(`${ServerUrl}/api/unified-interview/${sessionId}`, {
          withCredentials: true,
        });
        if (!cancelled) {
          setSession(res.data?.session || null);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err.response?.status === 401
              ? "Please sign in to access your interview session."
              : err.response?.data?.message || "Interview session not found or inaccessible."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadSession();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const activeLoadedSession = sessionId ? session : null;
  const activeLoading = sessionId ? loading : false;
  const activeErrorMsg = sessionId ? errorMsg : "";

  const currentStage = activeLoadedSession
    ? activeLoadedSession.currentStage || "resume_analysis"
    : "configure";
  const isCompleted = activeLoadedSession?.status === "completed";
  const isWideWorkspace = currentStage === "dsa_assessment";

  const handleSessionStarted = (newSession) => {
    setSession(newSession);
    navigate(`/interview/${newSession._id}`, { replace: true });
  };

  return (
    <AppLayout
      title={STAGE_TITLES[currentStage] || "Unified Interview"}
      showFooter={currentStage !== "verbal_interview" && currentStage !== "dsa_assessment"}
    >
      <div
        className={`mx-auto w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6 ${
          isWideWorkspace ? "max-w-[1440px]" : "max-w-6xl"
        }`}
      >
        {/* Continuous 5-Stage Progress Indicator */}
        <UnifiedProgressStepper currentStage={currentStage} isCompleted={isCompleted} />

        {activeLoading ? (
          <div className="saas-card rounded-2xl p-10 space-y-4">
            <div className="saas-skeleton h-6 w-64 rounded" />
            <div className="saas-skeleton h-4 w-96 rounded" />
            <div className="saas-skeleton h-48 w-full rounded-xl" />
          </div>
        ) : activeErrorMsg ? (
          <div className="saas-card rounded-2xl p-10 text-center space-y-4">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{activeErrorMsg}</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/interview")}
                className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Start New Interview
              </button>
              <button
                type="button"
                onClick={() => navigate("/history")}
                className="btn-secondary rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Interview History
              </button>
            </div>
          </div>
        ) : !activeLoadedSession ? (
          <Stage0Configure
            supportedRoles={supportedRoles}
            activeSession={activeSession}
            onSessionStarted={handleSessionStarted}
          />
        ) : currentStage === "resume_analysis" ? (
          <Stage1ResumeSummary
            session={activeLoadedSession}
            onSessionUpdated={(updated) => setSession(updated)}
          />
        ) : currentStage === "verbal_interview" ? (
          <Stage2VerbalInterview
            session={activeLoadedSession}
            userName={userData?.name}
            onSessionUpdated={(updated) => setSession(updated)}
          />
        ) : currentStage === "dsa_assessment" ? (
          <Stage3DsaChallenge
            session={activeLoadedSession}
            onSessionUpdated={(updated) => setSession(updated)}
          />
        ) : currentStage === "technical_quiz" ? (
          <Stage4TechnicalQuiz
            session={activeLoadedSession}
            onSessionUpdated={(updated) => setSession(updated)}
          />
        ) : (
          <Stage5FinalReport
            session={activeLoadedSession}
            onSessionUpdated={(updated) => setSession(updated)}
          />
        )}
      </div>
    </AppLayout>
  );
}

export default UnifiedInterviewPage;
