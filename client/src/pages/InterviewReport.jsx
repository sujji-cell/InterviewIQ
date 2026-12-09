import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { ServerUrl } from "../App.jsx";
import AppLayout from "../components/AppLayout.jsx";
import Step3Report from "../components/Step3Report.jsx";

function InterviewReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchReport = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const result = await axios.get(`${ServerUrl}/api/interview/report/${id}`, {
          withCredentials: true,
        });
        if (!cancelled) {
          setReport(result.data);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              "Could not load this interview report. Make sure you are signed in."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchReport();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <AppLayout title="Performance Report">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {loading ? (
          <div className="space-y-6">
            <div className="saas-skeleton h-10 w-72 rounded-xl" />
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4 space-y-6">
                <div className="saas-card rounded-2xl p-6 space-y-4">
                  <div className="saas-skeleton mx-auto h-36 w-36 rounded-full" />
                  <div className="saas-skeleton mx-auto h-4 w-40 rounded" />
                </div>
                <div className="saas-card rounded-2xl p-6 space-y-4">
                  <div className="saas-skeleton h-4 w-32 rounded" />
                  <div className="saas-skeleton h-3 w-full rounded" />
                  <div className="saas-skeleton h-3 w-full rounded" />
                  <div className="saas-skeleton h-3 w-full rounded" />
                </div>
              </div>
              <div className="lg:col-span-8 space-y-6">
                <div className="saas-card rounded-2xl p-6">
                  <div className="saas-skeleton h-64 w-full rounded-xl" />
                </div>
              </div>
            </div>
          </div>
        ) : errorMsg || !report ? (
          <div className="saas-card rounded-2xl p-10 text-center space-y-4">
            <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Report unavailable
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{errorMsg}</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/history")}
                className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Back to History
              </button>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="btn-secondary rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Overview
              </button>
            </div>
          </div>
        ) : (
          <Step3Report report={report} />
        )}
      </div>
    </AppLayout>
  );
}

export default InterviewReport;