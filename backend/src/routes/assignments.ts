import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Assignment from "../models/Assignment";
import { generationQueue } from "../services/queueService";

const router = Router();

// Multer setup

const uploadsDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  dest: uploadsDir,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});


router.post("/", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const body = JSON.parse(req.body.data || "{}");
    const file = (req as any).file; 

    const totalQuestions: number = (body.questionTypes || []).reduce(
      (s: number, q: any) => s + q.count,
      0
    );
    const maxMarks: number = (body.questionTypes || []).reduce(
      (s: number, q: any) => s + q.count * q.marksEach,
      0
    );

    const assignment = await Assignment.create({
      dueDate: new Date(body.dueDate),
      questionTypes: body.questionTypes,
      additionalInstructions: body.additionalInstructions || "",
      totalQuestions,
      maxMarks,
      uploadedFileName: file?.originalname || null,
      uploadedFilePath: file?.path || null,
      status: "pending",
    });

    await generationQueue.add("generate", {
      assignmentId: assignment._id.toString(),
    });

    res.status(201).json(assignment);
  } catch (err: any) {
    console.error("Create error:", err);
    res.status(500).json({ error: err.message });
  }
});


router.get("/", async (_req: Request, res: Response) => {
  try {
    const list = await Assignment.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const doc = await Assignment.findById(req.params.id);
    if (!doc) { res.status(404).json({ error: "Not found" }); return; }
    res.json(doc);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE  /api/assignments/:id 

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const doc = await Assignment.findByIdAndDelete(req.params.id);
    if (!doc) { res.status(404).json({ error: "Not found" }); return; }

    if (doc.uploadedFilePath && fs.existsSync(doc.uploadedFilePath)) {
      fs.unlinkSync(doc.uploadedFilePath);
    }
    res.json({ message: "Deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST  /api/assignments/:id/regenerate 

router.post("/:id/regenerate", async (req: Request, res: Response) => {
  try {
    const doc = await Assignment.findByIdAndUpdate(
      req.params.id,
      { status: "pending", generatedPaper: null },
      { returnDocument: "after" }
    );
    if (!doc) { res.status(404).json({ error: "Not found" }); return; }

    await generationQueue.add("generate", {
      assignmentId: doc._id.toString(),
    });
    res.json(doc);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
