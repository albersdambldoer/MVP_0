/**
 * BullMQ + Upstash Redis — use from API routes or worker process only.
 * Service role keys stay server-side.
 */
export function getVideoProcessingQueue(): never {
  throw new Error(
    "Queue not configured. Set UPSTASH_REDIS_URL and wire BullMQ in worker/index.ts.",
  );
}
