import { useRef, useState } from "react";
import {
  AlertTriangle,
  FileUp,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { apiClient, ApiError } from "../api/client";
import type { Resume } from "../types/api";
import { formatBytes } from "../utils/formatters";

const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];

function isSupportedResume(file: File): boolean {
  const lower = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function ResumeParserPlayground() {
  const [mode, setMode] = useState<"file" | "text">("file");
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedResume, setParsedResume] = useState<Resume | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSelectFile = (incoming: File | undefined) => {
    if (!incoming) return;
    if (!isSupportedResume(incoming)) {
      setError(`Unsupported file '${incoming.name}'. Please upload a .pdf or .docx resume.`);
      return;
    }
    setError(null);
    setFile(incoming);
  };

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
          <div className="single-upload-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              hidden
              aria-label="Upload resume file"
              onChange={(e) => {
                handleSelectFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            {!file ? (
              <div
                className={`dropzone dropzone--compact ${dragActive ? "dropzone--active" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleSelectFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <div className="dropzone__badge">
                  <UploadCloud size={22} />
                </div>
                <p className="dropzone__title">Drop a resume here or click to select a file</p>
                <p className="dropzone__subtitle">PDF or DOCX format • Max 10 MB</p>
                <span className="btn btn--secondary btn--sm dropzone__cta">Browse Resume</span>
              </div>
            ) : (
              <div className="selected-file-card">
                <div className="file-item__meta">
                  <span className="file-ext">
                    {file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "DOCX"}
                  </span>
                  <div>
                    <div className="file-name">{file.name}</div>
                    <div className="file-size">{formatBytes(file.size)} • Ready to extract</div>
                  </div>
                </div>
                <div className="button-row">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <RefreshCw size={13} /> Change File
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setFile(null)}
                    aria-label="Remove selected file"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )}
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
