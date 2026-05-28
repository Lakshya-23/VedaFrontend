import { Queue, Worker, Job } from "bullmq";
import { Server as SocketServer } from "socket.io";
import { REDIS_URL } from "../config";
import Assignment from "../models/Assignment";
import { generateQuestionPaper } from "./aiService";

let io: SocketServer;

export const setSocketIO = (socketIO: SocketServer) => {
  io = socketIO;
};

const conn = { url: REDIS_URL, maxRetriesPerRequest: null as null };

// Queue 

export const generationQueue = new Queue("generation", {
  connection: conn as any,
  prefix: "vedaai2",
});

// Worker
export const startWorker = () => {
  const worker = new Worker(
    "generation",
    async (job: Job) => {
      const { assignmentId } = job.data;
      console.log(`⚙️  Processing job for assignment ${assignmentId}`);

      try {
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

        // Call Api
        const paper = await generateQuestionPaper({
          questionTypes: assignment.questionTypes as any,
          additionalInstructions: assignment.additionalInstructions,
          uploadedFilePath: assignment.uploadedFilePath,
          uploadedFileName: assignment.uploadedFileName,
        });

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
        console.error(" Generation failed:", err.message);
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
      // Conservative polling
      drainDelay: 30_000, 
      lockDuration: 120_000, // 2 min lock
    }
  );

  worker.on("completed", (job) =>
    console.log(`Job ${job.id} completed`)
  );
  worker.on("failed", (job, err) =>
    console.error(` Job ${job?.id} failed:`, err.message)
  );

  console.log("BullMQ worker started ");
  return worker;
};
