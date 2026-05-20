export type ParseApiResponseResult<T> = {
  ok: boolean;
  data?: T;
  message: string;
  status: number;
};

type ApiErrorBody = {
  error?: string;
  details?: string;
};

function friendlyStatusMessage(status: number): string {
  if (status === 413) return "File is too large. Please upload a smaller file (max 100MB).";
  if (status === 401 || status === 403) return "Unauthorized access. Please log in again.";
  if (status === 502 || status === 504) return "Server is temporarily unavailable. Please try again later.";
  if (status === 404) return "The requested resource was not found.";
  return `Request failed (${status}).`;
}

function friendlyPlainTextMessage(text: string, status: number): string {
  const trimmed = text.trim();
  if (!trimmed) return friendlyStatusMessage(status);
  if (/request entity too large/i.test(trimmed)) {
    return "File is too large. Please upload a smaller file (max 100MB).";
  }
  if (trimmed.length > 240) return friendlyStatusMessage(status);
  return trimmed;
}

function tryParseJson<T>(text: string): T | null {
  const trimmed = text.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return null;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

function extractApiErrorMessage(json: ApiErrorBody | null, text: string, status: number): string {
  if (json) {
    const fromApi = json.details ?? json.error;
    if (fromApi) return fromApi;
  }
  return friendlyPlainTextMessage(text, status);
}

/**
 * Safely reads a fetch Response body once (never calls response.json() directly).
 */
export async function parseApiResponse<T>(response: Response): Promise<ParseApiResponseResult<T>> {
  const status = response.status;
  const text = await response.text();
  const json = tryParseJson<T & ApiErrorBody>(text);

  if (!response.ok) {
    return {
      ok: false,
      message: extractApiErrorMessage(json as ApiErrorBody | null, text, status),
      status,
    };
  }

  if (json !== null) {
    return { ok: true, data: json as T, message: "", status };
  }

  if (!text.trim()) {
    return { ok: true, data: {} as T, message: "", status };
  }

  return {
    ok: false,
    message: "Unexpected response from server.",
    status,
  };
}
