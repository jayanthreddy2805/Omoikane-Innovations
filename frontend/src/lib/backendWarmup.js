export const BACKEND_WARM_COOLDOWN_MS = 4 * 60 * 1000;
export const DEFAULT_SUBMISSION_TIMEOUT_MS = 75_000;
export const SLOW_SUBMISSION_THRESHOLD_MS = 3_500;
export const SLOW_WAKE_NOTICE_TEXT =
  "Waking the response service after an idle period — please keep this page open while your submission finishes saving.";
export const WAKE_TIMEOUT_ERROR_TEXT =
  "The server is taking longer than expected to wake up. Please wait a moment and try submitting again.";

const lastWarmAtByOrigin = new Map();

/**
 * Triggers at most one lightweight, cache-bypassed GET to /actuator/health per
 * cooldown window on genuine user form intent so a sleeping free-tier API
 * starts booting before the visitor clicks Submit.
 */
export function warmBackendApi(baseUrl) {
  if (typeof window === "undefined" || typeof fetch !== "function" || !baseUrl) {
    return;
  }

  const normalized = String(baseUrl).trim().replace(/\/+$/, "");
  if (!normalized) return;

  const now = Date.now();
  const previous = lastWarmAtByOrigin.get(normalized) ?? 0;
  if (now - previous < BACKEND_WARM_COOLDOWN_MS) {
    return;
  }

  lastWarmAtByOrigin.set(normalized, now);
  try {
    void fetch(`${normalized}/actuator/health`, {
      method: "GET",
      mode: "no-cors",
      cache: "no-store",
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore synchronous URL/CSP/network errors; submission still proceeds directly.
  }
}

/**
 * Wraps fetch with an AbortController deadline so requests never hang forever
 * if a cold wake stalls, while leaving enough budget for free-tier startup.
 */
export async function fetchWithTimeout(
  url,
  options = {},
  timeoutMs = DEFAULT_SUBMISSION_TIMEOUT_MS,
) {
  const controller = new AbortController();
  const externalSignal = options.signal;
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason);
    } else {
      externalSignal.addEventListener("abort", () => controller.abort(externalSignal.reason), { once: true });
    }
  }
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export function isTransientWakeStatus(status) {
  return status === 502 || status === 503 || status === 504;
}

export function isAbortTimeoutError(error) {
  return Boolean(error && typeof error === "object" && error.name === "AbortError");
}

