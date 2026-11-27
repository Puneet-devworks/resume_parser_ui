export interface HealthResponse {
  status: string;
  model: string;
  groq_configured: boolean;
}

export interface JobD {
  role: string;
  required_skills: string[];
  preferred_skills: string[];
  minimum_experience: number | null;
  education_requirements: string[];
  responsibilities: string[];
}

export interface Experience {
  company: string | null;
  role: string | null;
  duration: string | null;
  description: string | null;
  skills_used: string[];
}

export interface Resume {
  name: string | null;
  email: string | null;
  phone: string | null;
  total_experience_years: number | null;
  skills: string[];
  experiences: Experience[];
  education: string[];
  projects: string[];
  certifications: string[];
}

export interface MatchResult {
  score: number;
  details: Record<string, unknown>;
}

export interface CandidateEvaluation {
  filename: string | null;
  parsed_resume: Resume;
  match_result: MatchResult;
}

export interface SingleEvaluationResponse {
  job: JobD;
  evaluation: CandidateEvaluation;
}

export interface FailedFile {
  filename: string;
  error: string;
}

export interface BatchEvaluationResponse {
  job: JobD;
  total_processed: number;
  failed_files: FailedFile[];
  results: CandidateEvaluation[];
  top_candidates: CandidateEvaluation[];
  lowest_candidates: CandidateEvaluation[];
}
