/**
 * Safely extracts a human-readable string from API error payloads
 * (handles both plain strings and gateway objects like `{ code, message, id }`
 * so React never throws Minified Error #31).
 */
export function extractErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "string" && err.trim().length > 0) {
    return err;
  }
  if (err && typeof err === "object") {
    const rec = err as Record<string, unknown>;
    if (typeof rec.message === "string" && rec.message.trim().length > 0) {
      return rec.message;
    }
    if (typeof rec.error === "string" && rec.error.trim().length > 0) {
      return rec.error;
    }
  }
  return fallback;
}
