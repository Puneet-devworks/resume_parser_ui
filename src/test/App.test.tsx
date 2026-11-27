import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { normalizeMatchDetails } from "../utils/formatters";

describe("normalizeMatchDetails", () => {
  it("normalizes LLM detail keys consistently", () => {
    const normalized = normalizeMatchDetails({
      candidate_name: "Alice",
      matching_skills: ["Python", "AWS"],
      missing_important_skills: ["Rust"],
      experience_requirement_met: true,
      final_verdict: "Strong candidate",
    });

    expect(normalized.candidateName).toBe("Alice");
    expect(normalized.matchingSkills).toEqual(["Python", "AWS"]);
    expect(normalized.missingSkills).toEqual(["Rust"]);
    expect(normalized.experienceMet).toBe(true);
    expect(normalized.finalVerdict).toBe("Strong candidate");
  });
});

describe("App integration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("checks backend health and runs batch evaluation flow", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/health")) {
        return new Response(
          JSON.stringify({ status: "ok", model: "openai/gpt-oss-120b", groq_configured: true }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("/api/v1/evaluate")) {
        return new Response(
          JSON.stringify({
            job: {
              role: "SDE-I",
              required_skills: ["Python", "Data Structures"],
              preferred_skills: ["AWS"],
              minimum_experience: null,
              education_requirements: ["B.S. in CS"],
              responsibilities: ["Build services"],
            },
            total_processed: 1,
            failed_files: [],
            results: [
              {
                filename: "alice.pdf",
                parsed_resume: {
                  name: "Alice Doe",
                  email: "alice@example.com",
                  phone: "555-0100",
                  total_experience_years: 1.5,
                  skills: ["Python", "AWS"],
                  experiences: [],
                  education: ["B.Tech CS"],
                  projects: ["Distributed Cache"],
                  certifications: [],
                },
                match_result: {
                  score: 91,
                  details: {
                    candidate_name: "Alice Doe",
                    matching_skills: ["Python", "AWS"],
                    missing_important_skills: [],
                    experience_requirement_met: true,
                    final_verdict: "Great match for SDE-I",
                  },
                },
              },
            ],
            top_candidates: [
              {
                filename: "alice.pdf",
                parsed_resume: {
                  name: "Alice Doe",
                  email: "alice@example.com",
                  phone: "555-0100",
                  total_experience_years: 1.5,
                  skills: ["Python", "AWS"],
                  experiences: [],
                  education: ["B.Tech CS"],
                  projects: ["Distributed Cache"],
                  certifications: [],
                },
                match_result: {
                  score: 91,
                  details: {
                    candidate_name: "Alice Doe",
                    final_verdict: "Great match for SDE-I",
                  },
                },
              },
            ],
            lowest_candidates: [],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ detail: "Not found" }), { status: 404 });
    });

    vi.stubGlobal("fetch", fetchMock);

    const { container } = render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/API Online/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole("button", { name: /Backend URL/i })).not.toBeInTheDocument();

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const pdfFile = new File(["dummy pdf"], "alice.pdf", { type: "application/pdf" });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    const runButton = screen.getByRole("button", { name: /Evaluate & Rank Candidates/i });
    fireEvent.click(runButton);

    await waitFor(() => {
      expect(screen.getByText(/Ranked Leaderboard \(1\)/i)).toBeInTheDocument();
    });

    expect(screen.getAllByText("Alice Doe").length).toBeGreaterThan(0);
    expect(screen.getByText(/91% Match/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Great match for SDE-I/i).length).toBeGreaterThan(0);
  });

  it("renders custom file picker in Single Resume Extractor and shows selected file card", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ status: "ok", model: "openai/gpt-oss-120b", groq_configured: true }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Single Resume Extractor/i }));

    expect(screen.getByText(/Browse Resume/i)).toBeInTheDocument();

    const fileInput = screen.getByLabelText(/Upload resume file/i) as HTMLInputElement;
    const docxFile = new File(["dummy docx"], "candidate.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    fireEvent.change(fileInput, { target: { files: [docxFile] } });

    expect(screen.getByText("candidate.docx")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Change File/i })).toBeInTheDocument();
  });
});
