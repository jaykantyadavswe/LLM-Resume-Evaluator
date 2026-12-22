import type {
  EvaluationResponse,
  EvaluationHistoryDetail,
  EvaluationHistoryPage,
  HealthResponse,
  JobDescriptionResponse,
  ResumeUploadResponse,
  AuthResponse,
  UsageSummary,
  UserAccount,
} from "../types/index";

function resolveApiBaseUrl(configuredBaseUrl?: string): string {
  const defaultBaseUrl =
    typeof window === "undefined"
      ? "http://localhost:8000"
      : `http://${window.location.hostname}:8000`;
  const baseUrl = configuredBaseUrl?.trim() || defaultBaseUrl;

  if (typeof window === "undefined") {
    return baseUrl.replace(/\/+$/, "");
  }

  const apiUrl = new URL(baseUrl, window.location.origin);
  const loopbackHosts = new Set(["localhost", "127.0.0.1"]);
  if (
    loopbackHosts.has(window.location.hostname) &&
    loopbackHosts.has(apiUrl.hostname)
  ) {
    apiUrl.hostname = window.location.hostname;
  }

  return apiUrl.toString().replace(/\/+$/, "");
}

const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...init,
  });

  if (!response.ok) {
    throw new ApiError(await getErrorMessage(response), response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function getErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed (${response.status}${response.statusText ? ` ${response.statusText}` : ""}).`;

  try {
    const body: unknown = await response.json();

    if (typeof body === "object" && body !== null && "detail" in body) {
      const detail = body.detail;

      if (typeof detail === "string" && detail.trim()) {
        return detail;
      }

      if (Array.isArray(detail)) {
        const messages = detail
          .map((item) => {
            if (typeof item !== "object" || item === null || !("msg" in item)) {
              return null;
            }

            const message = item.msg;
            return typeof message === "string" ? message : null;
          })
          .filter((message): message is string => Boolean(message));

        if (messages.length) {
          return messages.join(" ");
        }
      }
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export function getApiHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/health");
}

export function signUp(
  fullName: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: fullName, email, password }),
  });
}

export function signIn(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export function signOut(): Promise<{ status: string }> {
  return request<{ status: string }>("/auth/logout", { method: "POST" });
}

export function getCurrentAccount(): Promise<UserAccount> {
  return request<UserAccount>("/auth/me");
}

export function uploadResume(file: File): Promise<ResumeUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return request<ResumeUploadResponse>("/resume/upload", {
    method: "POST",
    body: formData,
  });
}

export function getEvaluationHistory(options: {
  limit?: number;
  offset?: number;
  search?: string;
} = {}): Promise<EvaluationHistoryPage> {
  const query = new URLSearchParams();
  query.set("limit", String(options.limit ?? 20));
  query.set("offset", String(options.offset ?? 0));
  if (options.search?.trim()) query.set("search", options.search.trim());

  return request<EvaluationHistoryPage>(`/evaluations/history?${query.toString()}`);
}

export function getEvaluationDetail(id: string): Promise<EvaluationHistoryDetail> {
  return request<EvaluationHistoryDetail>(`/evaluations/history/${encodeURIComponent(id)}`);
}

export function deleteEvaluation(id: string): Promise<void> {
  return request<void>(`/evaluations/history/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getUsageSummary(): Promise<UsageSummary> {
  return request<UsageSummary>("/evaluations/usage");
}

export function analyzeJobDescription(
  description: string,
): Promise<JobDescriptionResponse> {
  const formData = new FormData();
  formData.append("description", description);

  return request<JobDescriptionResponse>("/job-description/analyze", {
    method: "POST",
    body: formData,
  });
}

export function analyzeCandidate(
  resumeFile: File,
  jobDescription: string,
): Promise<EvaluationResponse> {
  const formData = new FormData();
  formData.append("resume_file", resumeFile);
  formData.append("job_description", jobDescription);

  return request<EvaluationResponse>("/evaluation/analyze", {
    method: "POST",
    body: formData,
  });
}
