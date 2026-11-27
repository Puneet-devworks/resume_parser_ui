import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FileSearch, Layers, RefreshCw, XCircle } from "lucide-react";
import { apiClient } from "./api/client";
import { BatchScreener } from "./components/BatchScreener";
import { ResumeParserPlayground } from "./components/ResumeParserPlayground";
import type { HealthResponse } from "./types/api";

type ActiveTab = "screen" | "parser";

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("screen");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const refreshHealth = useCallback(async () => {
    setCheckingHealth(true);
    setHealthError(null);
    try {
      const data = await apiClient.checkHealth();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setHealthError(err instanceof Error ? err.message : "Backend offline");
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="brand">
            <div className="brand__logo">
              <FileSearch size={20} />
            </div>
            <div>
              <h1 className="brand__title">ResumeLens AI</h1>
              <p className="brand__subtitle">FastAPI + Groq Resume Screening & Ranking</p>
            </div>
          </div>

          <div className="topbar__actions">
            <div
              className={`status-pill ${
                health ? (health.groq_configured ? "status-pill--ok" : "status-pill--warn") : "status-pill--err"
              }`}
              title={healthError || (health ? `Model: ${health.model}` : "Checking backend...")}
            >
              {health ? (
                <>
                  <CheckCircle2 size={14} />
                  <span>
                    API Online • {health.groq_configured ? health.model : "GROQ_API_KEY missing"}
                  </span>
                </>
              ) : (
                <>
                  <XCircle size={14} />
                  <span>{checkingHealth ? "Checking API..." : "Backend Unreachable"}</span>
                </>
              )}
              <button
                type="button"
                className="icon-btn icon-btn--inline"
                onClick={() => void refreshHealth()}
                aria-label="Refresh backend status"
              >
                <RefreshCw size={13} className={checkingHealth ? "spin" : ""} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className="tabbar">
        <div className="tabbar__inner">
          <button
            type="button"
            className={`tab ${activeTab === "screen" ? "tab--active" : ""}`}
            onClick={() => setActiveTab("screen")}
          >
            <Layers size={16} /> Screen & Rank Candidates
          </button>
          <button
            type="button"
            className={`tab ${activeTab === "parser" ? "tab--active" : ""}`}
            onClick={() => setActiveTab("parser")}
          >
            <FileSearch size={16} /> Single Resume Extractor
          </button>
        </div>
      </nav>

      <main className="main-content">
        {activeTab === "screen" ? <BatchScreener /> : <ResumeParserPlayground />}
      </main>
    </div>
  );
}

export default App;
