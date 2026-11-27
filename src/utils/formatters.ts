export type ScoreTier = "high" | "medium" | "low";

export function getScoreTier(score: number): ScoreTier {
  if (score >= 80) return "high";
  if (score >= 55) return "medium";
  return "low";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function pickFirst(obj: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    if (key in obj && obj[key] !== undefined && obj[key] !== null) {
      return obj[key];
    }
  }
  const normalizedEntries = Object.entries(obj).map(([k, v]) => [
    k.toLowerCase().replace(/[\s_-]+/g, ""),
    v,
  ]) as Array<[string, unknown]>;

  for (const key of keys) {
    const target = key.toLowerCase().replace(/[\s_-]+/g, "");
    const match = normalizedEntries.find(([k]) => k === target);
    if (match && match[1] !== undefined && match[1] !== null) {
      return match[1];
    }
  }
  return undefined;
}

function toStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export interface NormalizedMatchDetails {
  candidateName: string | null;
  matchingSkills: string[];
  missingSkills: string[];
  experienceMet: string | boolean | null;
  finalVerdict: string | null;
  extraEntries: Array<[string, unknown]>;
}

export function normalizeMatchDetails(details: Record<string, unknown>): NormalizedMatchDetails {
  const candidateNameRaw = pickFirst(details, ["candidate_name", "Candidate name", "name"]);
  const matchingRaw = pickFirst(details, ["matching_skills", "Matching skills"]);
  const missingRaw = pickFirst(details, [
    "missing_important_skills",
    "Missing important skills",
    "missing_skills",
  ]);
  const expMetRaw = pickFirst(details, [
    "experience_requirement_met",
    "Whether experience requirement is met",
    "experience_met",
  ]);
  const verdictRaw = pickFirst(details, [
    "final_verdict",
    "A short final verdict",
    "short_final_verdict",
    "verdict",
  ]);

  const knownKeys = new Set([
    "candidatename",
    "name",
    "matchingskills",
    "missingimportantskills",
    "missingskills",
    "experiencerequirementmet",
    "whetherexperiencerequirementismet",
    "experiencemet",
    "overallmatchpercentage",
    "finalverdict",
    "ashortfinalverdict",
    "shortfinalverdict",
    "verdict",
  ]);

  const extraEntries = Object.entries(details).filter(
    ([k]) => !knownKeys.has(k.toLowerCase().replace(/[\s_-]+/g, ""))
  );

  return {
    candidateName: candidateNameRaw ? String(candidateNameRaw) : null,
    matchingSkills: toStringList(matchingRaw),
    missingSkills: toStringList(missingRaw),
    experienceMet:
      typeof expMetRaw === "boolean" || typeof expMetRaw === "string" ? expMetRaw : null,
    finalVerdict: verdictRaw ? String(verdictRaw) : null,
    extraEntries,
  };
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
