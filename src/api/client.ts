import type {
  BatchEvaluationResponse,
  HealthResponse,
  JobD,
  MatchResult,
  Resume,
  SingleEvaluationResponse,
} from "../types/api";

const STORAGE_KEY = "resume_parser_api_base_url";

export function getDefaultApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return (envUrl && envUrl.trim().replace(/\/+$/, "")) || "http://localhost:8000";
}

export function getApiBaseUrl(): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && saved.trim()) {
      return saved.trim().replace(/\/+$/, "");
    }
  } catch {
    // Ignore storage access errors
  }
  return getDefaultApiBaseUrl();
}

export function setApiBaseUrl(url: string): string {
  const normalized = url.trim().replace(/\/+$/, "") || getDefaultApiBaseUrl();
  try {
    window.localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Ignore storage access errors
  }
  return normalized;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body.detail === "string") {
      return body.detail;
    }
    if (Array.isArray(body.detail)) {
      return body.detail
        .map((item) => {
          if (item && typeof item === "object" && "msg" in item) {
            return String((item as { msg: unknown }).msg);
          }
          return JSON.stringify(item);
        })
        .join("; ");
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return `Request failed with status ${response.status}`;
}

async function request<T>(path: string, init?: RequestInit, baseUrl = getApiBaseUrl()): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, init);
  } catch {
    throw new ApiError(
      `Unable to reach backend at ${baseUrl}. Make sure the FastAPI server is running and CORS is enabled.`,
      0
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export const apiClient = {
  checkHealth(baseUrl?: string): Promise<HealthResponse> {
    return request<HealthResponse>("/health", undefined, baseUrl);
  },

  parseJob(jobDescription: string): Promise<JobD> {
    return request<JobD>("/api/v1/jobs/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_description: jobDescription }),
    });
  },

  parseResumeFile(file: File): Promise<Resume> {
    const formData = new FormData();
    formData.append("file", file);
    return request<Resume>("/api/v1/resumes/parse", {
      method: "POST",
      body: formData,
    });
  },

  parseResumeText(resumeText: string): Promise<Resume> {
    return request<Resume>("/api/v1/resumes/parse-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: resumeText }),
    });
  },

  matchCandidate(job: JobD, resume: Resume): Promise<MatchResult> {
    return request<MatchResult>("/api/v1/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job, resume }),
    });
  },

  evaluateSingle(jobDescription: string, file: File): Promise<SingleEvaluationResponse> {
    const formData = new FormData();
    formData.append("job_description", jobDescription);
    formData.append("file", file);
    return request<SingleEvaluationResponse>("/api/v1/evaluate-single", {
      method: "POST",
      body: formData,
    });
  },

  evaluateBatch(
    jobDescription: string,
    files: File[],
    topK = 2
  ): Promise<BatchEvaluationResponse> {
    const formData = new FormData();
    formData.append("job_description", jobDescription);
    for (const file of files) {
      formData.append("files", file);
    }
    return request<BatchEvaluationResponse>(`/api/v1/evaluate?top_k=${topK}`, {
      method: "POST",
      body: formData,
    });
  },
};
