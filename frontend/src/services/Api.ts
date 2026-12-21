
import type { EvaluationResponse } from "../types/index";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function analyzeCandidate(
  resumeFile: File,
  jobDescription: string
): Promise<EvaluationResponse> {
  const formData = new FormData();

  formData.append("resume_file", resumeFile);
  formData.append("job_description", jobDescription);

  const response = await fetch(
    `${API_BASE_URL}/evaluation/analyze`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    let message = "Candidate evaluation failed.";

    try {
      const errorData = await response.json();

      message =
        typeof errorData.detail === "string"
          ? errorData.detail
          : message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return response.json() as Promise<EvaluationResponse>;
}
