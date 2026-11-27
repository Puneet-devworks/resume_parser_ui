import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  Download,
  FileText,
  Loader2,
  Play,
  Sparkles,
  Trash2,
  Trophy,
  UploadCloud,
} from "lucide-react";
import { apiClient, ApiError } from "../api/client";
import { SAMPLE_AMAZON_SDE_JD } from "../data/sampleJob";
import type { BatchEvaluationResponse, CandidateEvaluation, JobD } from "../types/api";
import { downloadJson, formatBytes, normalizeMatchDetails } from "../utils/formatters";
import { CandidateDetailPanel } from "./CandidateDetailPanel";
import { JobSummaryCard } from "./JobSummaryCard";
import { ScoreRing } from "./ScoreRing";

const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];

function isSupportedResume(file: File): boolean {
  const lower = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function BatchScreener() {
  const [jobDescription, setJobDescription] = useState(SAMPLE_AMAZON_SDE_JD);
  const [files, setFiles] = useState<File[]>([]);
  const [topK, setTopK] = useState(2);
  const [dragActive, setDragActive] = useState(false);

  const [isParsingJob, setIsParsingJob] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [previewJob, setPreviewJob] = useState<JobD | null>(null);
  const [batchResult, setBatchResult] = useState<BatchEvaluationResponse | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const addFiles = (incoming: FileList | File[]) => {
    const next = Array.from(incoming);
    const rejected = next.filter((f) => !isSupportedResume(f));
    const accepted = next.filter(isSupportedResume);

    if (rejected.length > 0) {
      setError(
        `Skipped unsupported file(s): ${rejected.map((f) => f.name).join(", ")}. Only .pdf and .docx are allowed.`
      );
    } else {
      setError(null);
    }

    if (accepted.length > 0) {
      setFiles((prev) => {
        const existingKeys = new Set(prev.map((f) => `${f.name}-${f.size}`));
        const unique = accepted.filter((f) => !existingKeys.has(`${f.name}-${f.size}`));
        return [...prev, ...unique];
      });
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePreviewJob = async () => {
    if (!jobDescription.trim()) {
      setError("Please enter a job description first.");
      return;
    }
    setError(null);
    setIsParsingJob(true);
    try {
      const parsed = await apiClient.parseJob(jobDescription);
      setPreviewJob(parsed);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to parse job description.");
    } finally {
      setIsParsingJob(false);
    }
  };

  const handleEvaluate = async () => {
    if (!jobDescription.trim()) {
      setError("Please enter a job description before running evaluation.");
      return;
    }
    if (files.length === 0) {
      setError("Please upload at least one .pdf or .docx resume file.");
      return;
    }

    setError(null);
    setIsEvaluating(true);
    try {
      const result = await apiClient.evaluateBatch(jobDescription, files, topK);
      setBatchResult(result);
      setPreviewJob(result.job);
      setSelectedIndex(0);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Batch evaluation failed.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const selectedCandidate: CandidateEvaluation | null =
    batchResult && batchResult.results.length > 0
      ? batchResult.results[selectedIndex] ?? batchResult.results[0]
      : null;

  const avgScore =
    batchResult && batchResult.results.length > 0
      ? Math.round(
          batchResult.results.reduce((sum, item) => sum + item.match_result.score, 0) /
            batchResult.results.length
        )
      : 0;

  return (
    <div className="workspace-stack">
      <div className="input-grid">
        <section className="card">
          <div className="card__header">
            <div className="card__title-row">
              <FileText size={18} className="icon-accent" />
              <h2>1. Job Description</h2>
            </div>
            <div className="button-row">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setJobDescription(SAMPLE_AMAZON_SDE_JD)}
              >
                Load Sample SDE-I JD
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handlePreviewJob}
                disabled={isParsingJob || isEvaluating}
              >
                {isParsingJob ? (
                  <>
                    <Loader2 size={14} className="spin" /> Parsing...
                  </>
                ) : (
                  <>
                    <Sparkles size={14} /> Preview JD Schema
                  </>
                )}
              </button>
            </div>
          </div>

          <textarea
            className="jd-textarea"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            rows={12}
          />
          <div className="helper-row">
            <span>{jobDescription.length.toLocaleString()} characters</span>
            <span>Extracted via Groq structured JSON</span>
          </div>
        </section>

        <section className="card">
          <div className="card__header">
            <div className="card__title-row">
              <UploadCloud size={18} className="icon-accent" />
              <h2>2. Candidate Resumes</h2>
            </div>
            <label className="topk-control">
              <span>Top / Lowest K</span>
              <input
                type="number"
                min={1}
                max={20}
                value={topK}
                onChange={(e) => setTopK(Math.max(1, Math.min(20, Number(e.target.value) || 2)))}
              />
            </label>
          </div>

          <div
            className={`dropzone ${dragActive ? "dropzone--active" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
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
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <UploadCloud size={28} className="dropzone__icon" />
            <p className="dropzone__title">Drop PDF or DOCX resumes here, or click to browse</p>
            <p className="dropzone__subtitle">Supports multiple files (.pdf, .docx up to 10 MB each)</p>
          </div>

          {files.length > 0 && (
            <div className="file-list">
              <div className="file-list__header">
                <span>{files.length} file(s) queued</span>
                <button type="button" className="btn btn--ghost btn--xs" onClick={() => setFiles([])}>
                  Clear all
                </button>
              </div>
              <ul>
                {files.map((file, idx) => (
                  <li key={`${file.name}-${file.size}`} className="file-item">
                    <div className="file-item__meta">
                      <span className="file-ext">
                        {file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "DOCX"}
                      </span>
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">{formatBytes(file.size)}</span>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => removeFile(idx)}
                      aria-label={`Remove ${file.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="cta-bar">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={handleEvaluate}
              disabled={isEvaluating || files.length === 0}
            >
              {isEvaluating ? (
                <>
                  <Loader2 size={18} className="spin" /> Evaluating {files.length} resume(s)...
                </>
              ) : (
                <>
                  <Play size={18} /> Evaluate & Rank Candidates
                </>
              )}
            </button>
          </div>
        </section>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {previewJob && <JobSummaryCard job={previewJob} />}

      {batchResult && (
        <div className="results-stack">
          <div className="stats-bar">
            <div className="stat-card">
              <span className="stat-card__label">Target Role</span>
              <strong className="stat-card__value">{batchResult.job.role}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Processed</span>
              <strong className="stat-card__value">{batchResult.total_processed}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Average Match</span>
              <strong className="stat-card__value">{avgScore}%</strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Top Score</span>
              <strong className="stat-card__value">
                {batchResult.results[0]
                  ? `${Math.round(batchResult.results[0].match_result.score)}%`
                  : "—"}
              </strong>
            </div>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => downloadJson("candidate-screening-report.json", batchResult)}
            >
              <Download size={16} /> Export Report
            </button>
          </div>

          {batchResult.failed_files.length > 0 && (
            <div className="alert alert--warning">
              <AlertTriangle size={18} />
              <div>
                <strong>{batchResult.failed_files.length} file(s) failed to process:</strong>
                <ul className="compact-list">
                  {batchResult.failed_files.map((fail, idx) => (
                    <li key={idx}>
                      <code>{fail.filename}</code>: {fail.error}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {batchResult.results.length > 0 && (
            <>
              <div className="spotlight-grid">
                <section className="card">
                  <div className="card__header">
                    <div className="card__title-row">
                      <Trophy size={18} className="icon-success" />
                      <h3>Top {batchResult.top_candidates.length} Candidate(s)</h3>
                    </div>
                  </div>
                  <div className="spotlight-list">
                    {batchResult.top_candidates.map((cand, idx) => {
                      const details = normalizeMatchDetails(cand.match_result.details);
                      return (
                        <div key={idx} className="spotlight-item">
                          <div>
                            <strong>
                              #{idx + 1} {cand.parsed_resume.name || details.candidateName || cand.filename}
                            </strong>
                            <p className="muted-text">{details.finalVerdict || cand.filename}</p>
                          </div>
                          <ScoreRing score={cand.match_result.score} size={52} />
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="card">
                  <div className="card__header">
                    <div className="card__title-row">
                      <ArrowDownRight size={18} className="icon-warning" />
                      <h3>Lowest {batchResult.lowest_candidates.length} Candidate(s)</h3>
                    </div>
                  </div>
                  <div className="spotlight-list">
                    {batchResult.lowest_candidates.map((cand, idx) => {
                      const details = normalizeMatchDetails(cand.match_result.details);
                      return (
                        <div key={idx} className="spotlight-item">
                          <div>
                            <strong>
                              {cand.parsed_resume.name || details.candidateName || cand.filename}
                            </strong>
                            <p className="muted-text">{details.finalVerdict || cand.filename}</p>
                          </div>
                          <ScoreRing score={cand.match_result.score} size={52} />
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="leaderboard-layout">
                <section className="card leaderboard-list-card">
                  <div className="card__header">
                    <h3>Ranked Leaderboard ({batchResult.results.length})</h3>
                  </div>
                  <div className="leaderboard-list">
                    {batchResult.results.map((cand, idx) => {
                      const details = normalizeMatchDetails(cand.match_result.details);
                      const isActive = idx === selectedIndex;
                      return (
                        <button
                          key={`${cand.filename}-${idx}`}
                          type="button"
                          className={`leaderboard-row ${isActive ? "leaderboard-row--active" : ""}`}
                          onClick={() => setSelectedIndex(idx)}
                        >
                          <div className="leaderboard-row__rank">#{idx + 1}</div>
                          <div className="leaderboard-row__info">
                            <div className="leaderboard-row__name">
                              {cand.parsed_resume.name ||
                                details.candidateName ||
                                cand.filename ||
                                "Candidate"}
                            </div>
                            <div className="leaderboard-row__sub">
                              {cand.filename} • {cand.parsed_resume.skills.slice(0, 3).join(", ") || "No skills listed"}
                            </div>
                          </div>
                          <ScoreRing score={cand.match_result.score} size={48} />
                        </button>
                      );
                    })}
                  </div>
                </section>

                {selectedCandidate && <CandidateDetailPanel candidate={selectedCandidate} />}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
