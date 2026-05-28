
export interface QuestionType {
  type: string;
  count: number;
  marksEach: number;
}

export interface Question {
  number: number;
  text: string;
  difficulty: "Easy" | "Moderate" | "Challenging";
  marks: number;
}

export interface Section {
  title: string;
  heading: string;
  instruction: string;
  questions: Question[];
}

export interface AnswerKeyItem {
  number: number;
  answer: string;
}

export interface GeneratedPaper {
  aiSummary: string;
  title: string;
  subject: string;
  className: string;
  timeAllowed: string;
  sections: Section[];
  answerKey: AnswerKeyItem[];
}

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  className: string;
  schoolName: string;
  dueDate: string;
  timeAllowed: string;
  maxMarks: number;
  totalQuestions: number;
  questionTypes: QuestionType[];
  additionalInstructions: string;
  uploadedFileName: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  generatedPaper: GeneratedPaper | null;
  createdAt: string;
  updatedAt: string;
}

// Form helpers  

export const QUESTION_TYPE_OPTIONS = [
  "Multiple Choice Questions",
  "Short Questions",
  "Diagram/Graph-Based Questions",
  "Numerical Problems",
  "Long Answer Questions",
  "True/False Questions",
  "Fill in the Blanks",
] as const;
