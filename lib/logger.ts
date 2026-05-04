/**
 * Server-side debug / error logging. Enable verbose logs with DEBUG=1
 * or run in development (NODE_ENV=development).
 */

function isDebugEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" ||
    process.env.DEBUG === "1" ||
    process.env.LOG_LEVEL === "debug"
  );
}

/** Verbose diagnostic (development or DEBUG=1). */
export function debug(scope: string, ...args: unknown[]): void {
  if (!isDebugEnabled()) return;
  const ts = new Date().toISOString();
  console.log(`[debug:${scope}]`, ts, ...args);
}

/** Always printed — use for misconfiguration and hard failures. */
export function warn(scope: string, ...args: unknown[]): void {
  const ts = new Date().toISOString();
  console.warn(`[warn:${scope}]`, ts, ...args);
}

/** Always printed — full error detail for troubleshooting. */
export function logError(scope: string, err: unknown, extra?: Record<string, unknown>): void {
  const ts = new Date().toISOString();
  const detail = formatError(err);
  if (extra && Object.keys(extra).length > 0) {
    console.error(`[error:${scope}]`, ts, detail, extra);
  } else {
    console.error(`[error:${scope}]`, ts, detail);
  }
}

export function formatError(err: unknown): string {
  if (err instanceof Error) {
    const parts = [err.name + ": " + err.message];
    if (err.stack) parts.push(err.stack);
    if (err.cause !== undefined) {
      parts.push("cause: " + formatError(err.cause));
    }
    return parts.join("\n");
  }
  if (err && typeof err === "object" && "message" in err) {
    try {
      return JSON.stringify(err);
    } catch {
      return String(err);
    }
  }
  return String(err);
}
