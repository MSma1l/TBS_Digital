/*
 * Typed client for the TBS Digital FastAPI backend.
 *
 * Base URL comes from `NEXT_PUBLIC_API_URL` (inlined at build time). All calls
 * are made from the browser at runtime; every helper throws an `ApiError` on a
 * non-2xx response or a network failure so callers can fall back gracefully.
 *
 * The API contract is fixed and documented in `backend/README.md` /
 * `backend/app/schemas.py`. `SiteContent` mirrors `SiteData` field-for-field.
 */

import type { SiteData } from "./siteContent";

/** Base URL of the backend. Must be a static reference so Next.js can inline it. */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** localStorage key holding the admin bearer token. */
const TOKEN_KEY = "tbs_admin_token";

/** Error carrying the HTTP status (`0` means the request never reached the API). */
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** True when the request could not reach the backend at all (offline / CORS / down). */
export function isNetworkError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 0;
}

/** True when the backend rejected the token (expired / invalid). */
export function isUnauthorized(err: unknown): boolean {
  return err instanceof ApiError && err.status === 401;
}

// --- token storage (browser only) -----------------------------------------
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage unavailable — ignore */
  }
}

export function clearToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

// --- request payloads / responses ------------------------------------------
export type ContactSubmission = {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  project?: string;
  estimate?: string;
  /* The form's personal-data consent checkbox. Only ever `true`: the form does not submit
     without it, and the API answers anything else with a 422 (backend schemas.ConsentFlag). */
  consent: true;
};

/**
 * Delivery of a lead into the company CRM (backend `app/crm`, docs/17-crm.md):
 * `""` never queued (CRM not configured when it arrived, or an older lead),
 * `"pending"` waiting for its first/next attempt, `"sent"`, `"failed"`.
 */
export type CrmStatus = "" | "pending" | "sent" | "failed";

/**
 * A stored submission as returned by `GET /api/admin/submissions`. It carries when consent
 * was given rather than the flag — `""` on the leads that predate the checkbox.
 */
export type ContactSubmissionRecord = Omit<ContactSubmission, "consent"> & {
  id: string;
  created_at: string; // ISO 8601 timestamp
  consent_at?: string; // ISO 8601 timestamp, or ""
  crm_status?: CrmStatus;
};

/** One public review from /feedback, exactly as the API stores it (backend `FeedbackItem`). */
export type FeedbackItem = {
  id: string;
  /** Whole stars, 1–5. */
  rating: number;
  /** "" when the visitor left only a rating. */
  comment: string;
  /** "" when the visitor did not sign it. */
  name: string;
  /** ISO 8601 timestamp (UTC). */
  created_at: string;
};
/** A page of reviews, newest first. `average` and `count` cover ALL reviews, not the page. */
export type FeedbackPage = { average: number | null; count: number; items: FeedbackItem[] };
export type FeedbackInput = { rating: number; comment?: string; name?: string };

export type LoginResponse = { access_token: string; token_type: string };
export type AdminInfo = { username: string };
export type UploadResponse = { url: string };

/** One turn of the site assistant chat (`POST /api/assistant`). */
export type AssistantMessage = { role: "user" | "assistant"; content: string };
/** `source` says whether the AI answered or the server fell back to its FAQ. */
export type AssistantReply = { reply: string; source: "ai" | "faq" };

/**
 * Resolve a stored image reference to a URL the browser can load.
 *
 * Partner logos come from two places. Bundled assets (`/partners/crowe.png`) are
 * served by Next itself, so they are already correct. Uploaded logos are served by
 * the backend under `/api/uploads/…` and are stored site-relative on purpose — in
 * production nginx proxies `/api/` to the backend, so the same path works from the
 * site's own origin. In development the two run on different ports, so the API base
 * has to be prepended. An absolute URL is returned untouched.
 */
export function mediaUrl(path: string): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/api/")) return `${API_URL}${path}`;
  return path;
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
};

/** Extract a human-readable message from a FastAPI error body (`{detail: ...}`). */
function messageFromDetail(detail: unknown, fallback: string): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string };
    if (first?.msg) return first.msg;
  }
  return fallback;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // DNS failure, connection refused, CORS, offline, etc.
    throw new ApiError(0, "Nu s-a putut contacta serverul.");
  }

  if (!res.ok) {
    // TODO(i18n): "Eroare {status}" is a rare last-resort fallback (server `detail` is
    // used when present). Localize if these ever surface to users in another language.
    let message = res.statusText || `Eroare ${res.status}`;
    try {
      const data = (await res.json()) as { detail?: unknown };
      message = messageFromDetail(data?.detail, message);
    } catch {
      /* response had no JSON body — keep the status text */
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// --- endpoints -------------------------------------------------------------
/** GET /api/content — public. Returns the whole editable content document. */
export function fetchContent(): Promise<SiteData> {
  return request<SiteData>("/api/content");
}

/** PUT /api/content — admin. Replaces the whole content document. */
export function saveContent(data: SiteData, token: string): Promise<void> {
  return request<void>("/api/content", { method: "PUT", body: data, token });
}

/**
 * POST one file to an admin upload endpoint and return the path it is served from.
 *
 * `fetch` sets the multipart `Content-Type` (with its boundary) from the FormData,
 * so this bypasses the JSON `request()` helper rather than fighting its headers.
 */
async function uploadFile(path: string, file: File, token: string): Promise<string> {
  const form = new FormData();
  form.append("file", file);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
  } catch {
    throw new ApiError(0, "Nu s-a putut contacta serverul.");
  }

  if (!res.ok) {
    // TODO(i18n): "Eroare {status}" is a rare last-resort fallback (server `detail` is
    // used when present). Localize if these ever surface to users in another language.
    let message = res.statusText || `Eroare ${res.status}`;
    try {
      const data = (await res.json()) as { detail?: unknown };
      message = messageFromDetail(data?.detail, message);
    } catch {
      /* no JSON body — keep the status text */
    }
    throw new ApiError(res.status, message);
  }

  const data = (await res.json()) as UploadResponse;
  return data.url;
}

/**
 * POST /api/admin/uploads — admin. Stores a partner logo and returns its path
 * (`/api/uploads/<uuid>.webp`), ready to be saved as a partner's `logo`. The
 * admin sends every other image through it too (team photos, project screenshots).
 */
export function uploadLogo(file: File, token: string): Promise<string> {
  return uploadFile("/api/admin/uploads", file, token);
}

/**
 * POST /api/admin/uploads/capture — admin. Stores a project's full-page capture
 * (the whole site, top to bottom) and returns its path, ready to be saved as the
 * project's `fullPage`. Its own endpoint because `/api/admin/uploads` fits the
 * longest side into 1600px, which would shrink a site-tall image to a sliver.
 */
export function uploadCapture(file: File, token: string): Promise<string> {
  return uploadFile("/api/admin/uploads/capture", file, token);
}

/** POST /api/contact — public. Stores a contact-form submission. */
export function submitContact(payload: ContactSubmission): Promise<void> {
  return request<void>("/api/contact", { method: "POST", body: payload });
}

/** POST /api/feedback — public. Stores a review and returns it; it is public right away. */
export function submitFeedback(payload: FeedbackInput): Promise<FeedbackItem> {
  return request<FeedbackItem>("/api/feedback", { method: "POST", body: payload });
}

/** GET /api/feedback — public. Reviews newest first (`limit` 1–50) + the overall average. */
export function fetchFeedback(limit = 20, offset = 0): Promise<FeedbackPage> {
  return request<FeedbackPage>(`/api/feedback?limit=${limit}&offset=${offset}`);
}

/** DELETE /api/admin/feedback/{id} — admin. Removes a review from the public page. */
export function deleteFeedback(id: string, token: string): Promise<void> {
  return request<void>(`/api/admin/feedback/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}

/**
 * POST /api/assistant — public. Sends the recent chat (last item is the visitor's
 * question; at most 10 turns of ≤1000 chars, enforced by the API with a 422) and
 * returns the assistant's plain-text reply. 429 when the visitor is rate limited.
 */
export function askAssistant(
  locale: "ro" | "ru" | "en",
  messages: AssistantMessage[],
): Promise<AssistantReply> {
  return request<AssistantReply>("/api/assistant", {
    method: "POST",
    body: { locale, messages },
  });
}

/** POST /api/auth/login — public. Returns the bearer token on success. */
export async function login(username: string, password: string): Promise<string> {
  const res = await request<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: { username, password },
  });
  return res.access_token;
}

/** GET /api/auth/me — admin. Validates the token; throws on 401. */
export function fetchMe(token: string): Promise<AdminInfo> {
  return request<AdminInfo>("/api/auth/me", { token });
}

/**
 * GET /api/admin/submissions — admin. Returns contact submissions newest-first.
 * Sorted defensively here (by `created_at`/`id` desc) in case the API order ever
 * changes.
 */
export async function fetchSubmissions(
  token: string,
): Promise<ContactSubmissionRecord[]> {
  const rows = await request<ContactSubmissionRecord[]>(
    "/api/admin/submissions",
    { token },
  );
  return [...rows].sort((a, b) => {
    const byDate = (b.created_at ?? "").localeCompare(a.created_at ?? "");
    return byDate !== 0 ? byDate : (b.id ?? "").localeCompare(a.id ?? "");
  });
}

/**
 * DELETE /api/admin/submissions/{id} — admin. Removes a stored contact
 * submission. 204 on success; the caller (the Cereri tab) treats a 404 as a
 * user-visible error rather than a silent success, in case two admins are
 * looking at the panel at once.
 */
export function deleteSubmission(id: string, token: string): Promise<void> {
  return request<void>(`/api/admin/submissions/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}

/**
 * POST /api/admin/submissions/{id}/crm-resend — admin. Puts a lead back in the
 * CRM outbox and tries it again right away; returns the record with its new
 * `crm_status` ("pending"). 409 when the CRM integration isn't configured.
 */
export function resendSubmissionToCrm(
  id: string,
  token: string,
): Promise<ContactSubmissionRecord> {
  return request<ContactSubmissionRecord>(
    `/api/admin/submissions/${encodeURIComponent(id)}/crm-resend`,
    { method: "POST", token },
  );
}
