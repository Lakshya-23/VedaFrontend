import { Queue, Worker, Job } from "bullmq";
import { Server as SocketServer } from "socket.io";
import { REDIS_URL } from "../config";
import Assignment from "../models/Assignment";
import { generateQuestionPaper } from "./aiService";

let io: SocketServer;

/** Must be called once from index.ts so the worker can broadcast events. */
export const setSocketIO = (socketIO: SocketServer) => {
  io = socketIO;
};

/* ── Shared connection config (pass URL string — avoids ioredis version mismatch) */
const conn = { url: REDIS_URL, maxRetriesPerRequest: null as null };

/* ── Queue ────────────────────────────────────────────────────────── */

export const generationQueue = new Queue("generation", {
  connection: conn as any,
  prefix: "vedaai2",
});

/* ── Worker ───────────────────────────────────────────────────────── */

export const startWorker = () => {
  const worker = new Worker(
    "generation",
    async (job: Job) => {
      const { assignmentId } = job.data;
      console.log(`⚙️  Processing job for assignment ${assignmentId}`);

      try {
        // Mark processing
        const assignment = await Assignment.findByIdAndUpdate(
          assignmentId,
          { status: "processing" },
          { returnDocument: "after" }
        );
        if (!assignment) throw new Error("Assignment not found");

        io?.to(assignmentId).emit("status", {
          id: assignmentId,
          status: "processing",
        });

        // Call Gemini
        const paper = await generateQuestionPaper({
          questionTypes: assignment.questionTypes as any,
          additionalInstructions: assignment.additionalInstructions,
          uploadedFilePath: assignment.uploadedFilePath,
          uploadedFileName: assignment.uploadedFileName,
        });

        // Persist result
        const updated = await Assignment.findByIdAndUpdate(
          assignmentId,
          {
            status: "completed",
            generatedPaper: paper,
            title: paper.title || assignment.title,
            subject: paper.subject || assignment.subject,
            className: paper.className || assignment.className,
            timeAllowed: paper.timeAllowed || assignment.timeAllowed,
          },
          { returnDocument: "after" }
        );

        io?.to(assignmentId).emit("completed", {
          id: assignmentId,
          assignment: updated,
        });
        return updated;
      } catch (err: any) {
        console.error("❌ Generation failed:", err.message);
        await Assignment.findByIdAndUpdate(assignmentId, { status: "failed" });
        io?.to(assignmentId).emit("status", {
          id: assignmentId,
          status: "failed",
        });
        throw err;
      }
    },
    {
      connection: conn as any,
      prefix: "vedaai2",
      concurrency: 1,
      // ⚠️  Conservative polling — Upstash free tier (10 000 cmds / day-ish)
      drainDelay: 30_000, // check for new jobs every 30 s when idle
      lockDuration: 120_000, // 2 min lock while Gemini responds
    }
  );

  worker.on("completed", (job) =>
    console.log(`✅ Job ${job.id} completed`)
  );
  worker.on("failed", (job, err) =>
    console.error(`❌ Job ${job?.id} failed:`, err.message)
  );

  console.log("🏗️  BullMQ worker started (drainDelay 30 s)");
  return worker;
};
