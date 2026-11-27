import {
  Award,
  Briefcase,
  CheckCircle2,
  FolderGit2,
  GraduationCap,
  Mail,
  Phone,
  XCircle,
} from "lucide-react";
import type { CandidateEvaluation } from "../types/api";
import { getScoreTier, normalizeMatchDetails } from "../utils/formatters";
import { ScoreRing } from "./ScoreRing";

interface CandidateDetailPanelProps {
  candidate: CandidateEvaluation;
}

export function CandidateDetailPanel({ candidate }: CandidateDetailPanelProps) {
  const { parsed_resume: resume, match_result: match, filename } = candidate;
  const details = normalizeMatchDetails(match.details);
  const displayName = resume.name || details.candidateName || filename || "Unnamed Candidate";
  const scorePercent = Number.isInteger(match.score)
    ? match.score
    : Number(match.score.toFixed(1));
  const tier = getScoreTier(match.score);

  return (
    <div className="card detail-panel">
      <div className="detail-panel__top">
        <div>
          <div className="detail-panel__eyebrow">{filename || "Candidate Profile"}</div>
          <div className="detail-panel__title-row">
            <h3 className="detail-panel__name">{displayName}</h3>
            <span className={`badge badge--score-${tier}`}>{scorePercent}% Match</span>
          </div>
          <div className="contact-row">
            {resume.email && (
              <span>
                <Mail size={14} /> {resume.email}
              </span>
            )}
            {resume.phone && (
              <span>
                <Phone size={14} /> {resume.phone}
              </span>
            )}
            {resume.total_experience_years !== null && (
              <span>
                <Briefcase size={14} /> {resume.total_experience_years} yrs experience
              </span>
            )}
          </div>
        </div>
        <ScoreRing score={match.score} size={78} />
      </div>

      {details.finalVerdict && (
        <div className="verdict-box">
          <strong>Recruiter Verdict:</strong> {details.finalVerdict}
        </div>
      )}

      <div className="match-grid">
        <div>
          <div className="meta-label meta-label--success">
            <CheckCircle2 size={14} /> Matching Skills
          </div>
          <div className="pill-group">
            {details.matchingSkills.length > 0 ? (
              details.matchingSkills.map((skill, idx) => (
                <span key={idx} className="pill pill--success">
                  {skill}
                </span>
              ))
            ) : (
              <span className="muted-text">No explicit matching skills listed</span>
            )}
          </div>
        </div>

        <div>
          <div className="meta-label meta-label--danger">
            <XCircle size={14} /> Missing Important Skills
          </div>
          <div className="pill-group">
            {details.missingSkills.length > 0 ? (
              details.missingSkills.map((skill, idx) => (
                <span key={idx} className="pill pill--danger">
                  {skill}
                </span>
              ))
            ) : (
              <span className="muted-text">None flagged</span>
            )}
          </div>
        </div>
      </div>

      {details.experienceMet !== null && (
        <div className="exp-met-row">
          <span className="meta-label">Experience Requirement Met:</span>
          <span
            className={`badge ${
              details.experienceMet === true ||
              String(details.experienceMet).toLowerCase().startsWith("yes")
                ? "badge--success"
                : "badge--warning"
            }`}
          >
            {typeof details.experienceMet === "boolean"
              ? details.experienceMet
                ? "Yes"
                : "No"
              : details.experienceMet}
          </span>
        </div>
      )}

      <div className="divider" />

      <div className="profile-sections">
        <div>
          <div className="meta-label">All Extracted Skills ({resume.skills.length})</div>
          <div className="pill-group">
            {resume.skills.length > 0 ? (
              resume.skills.map((skill, idx) => (
                <span key={idx} className="pill pill--subtle">
                  {skill}
                </span>
              ))
            ) : (
              <span className="muted-text">None extracted</span>
            )}
          </div>
        </div>

        {resume.experiences.length > 0 && (
          <div>
            <div className="meta-label">
              <Briefcase size={14} /> Experience & Internships ({resume.experiences.length})
            </div>
            <div className="timeline">
              {resume.experiences.map((exp, idx) => (
                <div key={idx} className="timeline-item">
                  <div className="timeline-item__header">
                    <strong>{exp.role || "Role not specified"}</strong>
                    {exp.duration && <span className="muted-text">{exp.duration}</span>}
                  </div>
                  {exp.company && <div className="timeline-item__company">{exp.company}</div>}
                  {exp.description && <p className="timeline-item__desc">{exp.description}</p>}
                  {exp.skills_used.length > 0 && (
                    <div className="pill-group">
                      {exp.skills_used.map((skill, sIdx) => (
                        <span key={sIdx} className="pill pill--tiny">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {resume.education.length > 0 && (
          <div>
            <div className="meta-label">
              <GraduationCap size={14} /> Education
            </div>
            <ul className="compact-list">
              {resume.education.map((edu, idx) => (
                <li key={idx}>{edu}</li>
              ))}
            </ul>
          </div>
        )}

        {resume.projects.length > 0 && (
          <div>
            <div className="meta-label">
              <FolderGit2 size={14} /> Projects
            </div>
            <ul className="compact-list">
              {resume.projects.map((proj, idx) => (
                <li key={idx}>{proj}</li>
              ))}
            </ul>
          </div>
        )}

        {resume.certifications.length > 0 && (
          <div>
            <div className="meta-label">
              <Award size={14} /> Certifications
            </div>
            <ul className="compact-list">
              {resume.certifications.map((cert, idx) => (
                <li key={idx}>{cert}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
