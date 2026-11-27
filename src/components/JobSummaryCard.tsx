import { Briefcase, Clock, GraduationCap, Sparkles } from "lucide-react";
import type { JobD } from "../types/api";

interface JobSummaryCardProps {
  job: JobD;
}

export function JobSummaryCard({ job }: JobSummaryCardProps) {
  return (
    <section className="card">
      <div className="card__header">
        <div className="card__title-row">
          <Briefcase size={18} className="icon-accent" />
          <h3>Parsed Job Requirements</h3>
        </div>
        <span className="badge badge--neutral">{job.role}</span>
      </div>

      <div className="job-grid">
        <div>
          <div className="meta-label">
            <Clock size={14} /> Minimum Experience
          </div>
          <p className="meta-value">
            {job.minimum_experience !== null
              ? `${job.minimum_experience} year${job.minimum_experience === 1 ? "" : "s"}`
              : "Not specified (Entry / Flexible)"}
          </p>
        </div>

        <div>
          <div className="meta-label">
            <GraduationCap size={14} /> Education
          </div>
          {job.education_requirements.length > 0 ? (
            <ul className="compact-list">
              {job.education_requirements.map((edu, idx) => (
                <li key={idx}>{edu}</li>
              ))}
            </ul>
          ) : (
            <p className="muted-text">Not specified</p>
          )}
        </div>
      </div>

      <div className="skill-sections">
        <div>
          <div className="meta-label">Required Skills ({job.required_skills.length})</div>
          <div className="pill-group">
            {job.required_skills.length > 0 ? (
              job.required_skills.map((skill, idx) => (
                <span key={idx} className="pill pill--primary">
                  {skill}
                </span>
              ))
            ) : (
              <span className="muted-text">None extracted</span>
            )}
          </div>
        </div>

        <div>
          <div className="meta-label">
            <Sparkles size={14} /> Preferred Skills ({job.preferred_skills.length})
          </div>
          <div className="pill-group">
            {job.preferred_skills.length > 0 ? (
              job.preferred_skills.map((skill, idx) => (
                <span key={idx} className="pill pill--subtle">
                  {skill}
                </span>
              ))
            ) : (
              <span className="muted-text">None extracted</span>
            )}
          </div>
        </div>
      </div>

      {job.responsibilities.length > 0 && (
        <details className="details-toggle">
          <summary>Key Responsibilities ({job.responsibilities.length})</summary>
          <ul className="compact-list">
            {job.responsibilities.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
