import mongoose, { Schema, Document } from "mongoose";

const QuestionTypeSchema = new Schema(
  { type: { type: String, required: true }, count: Number, marksEach: Number },
  { _id: false }
);

const QuestionSchema = new Schema(
  {
    number: Number,
    text: String,
    difficulty: { type: String, enum: ["Easy", "Moderate", "Challenging"] },
    marks: Number,
  },
  { _id: false }
);

const SectionSchema = new Schema(
  {
    title: String,
    heading: String,
    instruction: String,
    questions: [QuestionSchema],
  },
  { _id: false }
);

const AnswerKeySchema = new Schema(
  { number: Number, answer: String },
  { _id: false }
);

const GeneratedPaperSchema = new Schema(
  {
    aiSummary: String,
    title: String,
    subject: String,
    className: String,
    timeAllowed: String,
    sections: [SectionSchema],
    answerKey: [AnswerKeySchema],
  },
  { _id: false }
);

// Main Assignment Schema

const AssignmentSchema = new Schema(
  {
    title: { type: String, default: "Untitled Assignment" },
    subject: { type: String, default: "" },
    className: { type: String, default: "" },
    schoolName: {
      type: String,
      default: "Delhi Public School, Sector-4, Bokaro",
    },
    dueDate: { type: Date, required: true },
    timeAllowed: { type: String, default: "45 minutes" },
    maxMarks: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    questionTypes: [QuestionTypeSchema],
    additionalInstructions: { type: String, default: "" },
    uploadedFileName: { type: String, default: null },
    uploadedFilePath: { type: String, default: null },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    generatedPaper: { type: GeneratedPaperSchema, default: null },
  },
  { timestamps: true }
);

export interface IAssignmentDoc extends Document {
  title: string;
  subject: string;
  className: string;
  schoolName: string;
  dueDate: Date;
  timeAllowed: string;
  maxMarks: number;
  totalQuestions: number;
  questionTypes: { type: string; count: number; marksEach: number }[];
  additionalInstructions: string;
  uploadedFileName: string | null;
  uploadedFilePath: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  generatedPaper: any;
  createdAt: Date;
  updatedAt: Date;
}

export default mongoose.model<IAssignmentDoc>("Assignment", AssignmentSchema);
