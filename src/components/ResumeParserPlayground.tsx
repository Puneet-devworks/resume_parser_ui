import { useState } from "react";
import { AlertTriangle, FileUp, Loader2, Sparkles } from "lucide-react";
import { apiClient, ApiError } from "../api/client";
import type { Resume } from "../types/api";

export function ResumeParserPlayground() {
  const [mode, setMode] = useState<"file" | "text">("file");
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedResume, setParsedResume] = useState<Resume | null>(null);

  const handleParse = async () => {
    setError(null);
    setLoading(true);
    try {
      if (mode === "file") {
        if (!file) {
          setError("Please select a .pdf or .docx file.");
          setLoading(false);
          return;
        }
        const data = await apiClient.parseResumeFile(file);
        setParsedResume(data);
      } else {
        if (!resumeText.trim()) {
          setError("Please paste resume text first.");
          setLoading(false);
          return;
        }
        const data = await apiClient.parseResumeText(resumeText);
        setParsedResume(data);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to parse resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="workspace-stack">
      <section className="card">
        <div className="card__header">
          <div className="card__title-row">
            <FileUp size={18} className="icon-accent" />
            <h2>Single Resume Extractor</h2>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={mode === "file" ? "segmented__btn segmented__btn--active" : "segmented__btn"}
              onClick={() => setMode("file")}
            >
              Upload PDF / DOCX
            </button>
            <button
              type="button"
              className={mode === "text" ? "segmented__btn segmented__btn--active" : "segmented__btn"}
              onClick={() => setMode("text")}
            >
              Paste Text
            </button>
          </div>
        </div>

        {mode === "file" ? (
          <div className="single-upload-row">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {file && <span className="muted-text">Selected: {file.name}</span>}
          </div>
        ) : (
          <textarea
            className="jd-textarea"
            rows={10}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste raw resume text here..."
          />
        )}

        <div className="cta-bar">
          <button type="button" className="btn btn--primary" onClick={handleParse} disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="spin" /> Extracting...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Extract Structured Resume
              </>
            )}
          </button>
        </div>
      </section>

      {error && (
        <div className="alert alert--error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {parsedResume && (
        <section className="card">
          <div className="card__header">
            <h3>{parsedResume.name || "Extracted Resume"}</h3>
            <span className="badge badge--neutral">
              {parsedResume.total_experience_years !== null
                ? `${parsedResume.total_experience_years} yrs exp`
                : "Experience N/A"}
            </span>
          </div>

          <div className="skill-sections">
            <div>
              <div className="meta-label">Skills ({parsedResume.skills.length})</div>
              <div className="pill-group">
                {parsedResume.skills.map((skill, idx) => (
                  <span key={idx} className="pill pill--primary">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <details className="details-toggle" open>
            <summary>Raw JSON Output</summary>
            <pre className="json-preview">{JSON.stringify(parsedResume, null, 2)}</pre>
          </details>
        </section>
      )}
    </div>
  );
}
