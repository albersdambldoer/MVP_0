/** Human-readable view counts (matches redesign spec). */
export function formatViewCount(n: number): string {
  if (n < 1000) return `${Math.floor(n).toLocaleString("en-US")} views`;
  if (n < 1_000_000) {
    const k = n / 1000;
    const rounded = k >= 10 ? k.toFixed(0) : k.toFixed(1).replace(/\.0$/, "");
    return `${rounded}K views`;
  }
  const m = n / 1_000_000;
  const rounded = m >= 10 ? m.toFixed(0) : m.toFixed(1).replace(/\.0$/, "");
  return `${rounded}M views`;
}

export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}
