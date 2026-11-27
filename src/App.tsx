import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FileSearch, Layers, RefreshCw, Server, Settings2, XCircle } from "lucide-react";
import { apiClient, getApiBaseUrl, setApiBaseUrl } from "./api/client";
import { BatchScreener } from "./components/BatchScreener";
import { ResumeParserPlayground } from "./components/ResumeParserPlayground";
import type { HealthResponse } from "./types/api";

type ActiveTab = "screen" | "parser";

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("screen");
  const [backendUrl, setBackendUrl] = useState<string>(() => getApiBaseUrl());
  const [showSettings, setShowSettings] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const refreshHealth = useCallback(async (targetUrl?: string) => {
    setCheckingHealth(true);
    setHealthError(null);
    try {
      const data = await apiClient.checkHealth(targetUrl ?? getApiBaseUrl());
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

  const handleSaveBackendUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = setApiBaseUrl(backendUrl);
    setBackendUrl(saved);
    setShowSettings(false);
    void refreshHealth(saved);
  };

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

            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setShowSettings((prev) => !prev)}
            >
              <Settings2 size={15} /> Backend URL
            </button>
          </div>
        </div>

        {showSettings && (
          <form className="settings-drawer" onSubmit={handleSaveBackendUrl}>
            <Server size={16} className="icon-accent" />
            <label htmlFor="backend-url-input">FastAPI Base URL:</label>
            <input
              id="backend-url-input"
              type="url"
              value={backendUrl}
              onChange={(e) => setBackendUrl(e.target.value)}
              placeholder="http://localhost:8000"
              required
            />
            <button type="submit" className="btn btn--primary btn--sm">
              Save & Test
            </button>
          </form>
        )}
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
