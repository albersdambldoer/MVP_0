/**
 * Ambient Life — video processing worker (BullMQ + Redis + FFmpeg).
 * Deploy separately (Railway/Render). Configure REDIS_URL, R2, Supabase service role, Resend.
 */
import "dotenv/config";

import { Worker } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(process.env.REDIS_URL ?? "redis://127.0.0.1:6379", {
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "video-processing",
  async (job) => {
    console.info("Received job", job.id, job.data);
    /* Steps 1–8 from spec: download → ffprobe → ffmpeg → upload R2 → update Supabase → email admin */
    throw new Error("Worker pipeline not fully configured in this environment.");
  },
  { connection },
);

worker.on("failed", (job, err) => {
  console.error("Job failed", job?.id, err);
});

console.info("Ambient Life worker listening on queue 'video-processing'.");
