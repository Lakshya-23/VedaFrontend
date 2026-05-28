import axios from "axios";
import fs from "fs";
import path from "path";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { PDFParse } = require("pdf-parse");
import { GEMINI_API_KEY } from "../config";
import { IQuestionType } from "../types";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

/* File content extraction  */

async function extractFileContent(
  filePath: string,
  fileName: string
): Promise<{
  text?: string;
  imageData?: { mimeType: string; data: string };
}> {
  const ext = path.extname(fileName).toLowerCase();
  const buffer = fs.readFileSync(filePath);

  if (ext === ".pdf") {
    const uint8 = new Uint8Array(buffer);
    const parser = new PDFParse(uint8);
    await parser.load();
    const result = await parser.getText();
    return { text: result.text || "" };
  }
  if (ext === ".txt") {
    return { text: buffer.toString("utf-8") };
  }
  if ([".jpg", ".jpeg", ".png"].includes(ext)) {
    return {
      imageData: {
        mimeType: ext === ".png" ? "image/png" : "image/jpeg",
        data: buffer.toString("base64"),
      },
    };
  }
  return { text: "" };
}

// Prompt
function buildPrompt(
  questionTypes: IQuestionType[],
  additionalInstructions: string,
  referenceText?: string
): string {
  const qConfig = questionTypes
    .map((qt) => `- ${qt.count} ${qt.type}, ${qt.marksEach} marks each`)
    .join("\n");

  const totalQ = questionTypes.reduce((s, q) => s + q.count, 0);
  const totalM = questionTypes.reduce((s, q) => s + q.count * q.marksEach, 0);

  return `You are an expert exam paper creator for Indian schools.
Generate a complete, structured question paper as **valid JSON only** (no markdown fences, no extra text).

School: Delhi Public School, Sector-4, Bokaro
Total Questions: ${totalQ}
Total Marks: ${totalM}

Question Configuration:
${qConfig}

${referenceText ? `Reference Material:\n${referenceText.substring(0, 8000)}\n` : ""}
${additionalInstructions ? `Additional Instructions: ${additionalInstructions}` : ""}

Respond with ONLY a JSON object matching this schema:
{
  "aiSummary": "Friendly 1-2 sentence summary of the generated paper",
  "title": "Assignment title (e.g. Quiz on Electricity)",
  "subject": "Subject name",
  "className": "Class / grade",
  "timeAllowed": "Time duration (e.g. 45 minutes)",
  "sections": [
    {
      "title": "Section A",
      "heading": "Short Answer Questions",
      "instruction": "Attempt all questions. Each question carries 2 marks",
      "questions": [
        { "number": 1, "text": "Question text", "difficulty": "Easy", "marks": 2 }
      ]
    }
  ],
  "answerKey": [
    { "number": 1, "answer": "Detailed answer text" }
  ]
}

Rules:
1. Group questions by type into sections (Section A, B, C …).
2. Distribute difficulty ≈ 40 % Easy, 40 % Moderate, 20 % Challenging.
3. Match exact question counts and marks from the configuration.
4. Generate realistic, curriculum-appropriate questions based on the reference material if provided.
5. Provide thorough answers in the answerKey.
6. Do NOT include anything outside the JSON object.`;
}

// Gemini API 
export async function generateQuestionPaper(params: {
  questionTypes: IQuestionType[];
  additionalInstructions: string;
  uploadedFilePath: string | null;
  uploadedFileName: string | null;
}) {
  // Extract content
  let fileContent: {
    text?: string;
    imageData?: { mimeType: string; data: string };
  } = {};

  if (params.uploadedFilePath && params.uploadedFileName) {
    try {
      console.log(`Reading uploaded file: ${params.uploadedFilePath} (${params.uploadedFileName})`);
      if (!fs.existsSync(params.uploadedFilePath)) {
        console.warn(`File does not exist at path: ${params.uploadedFilePath}`);
      } else {
        fileContent = await extractFileContent(
          params.uploadedFilePath,
          params.uploadedFileName
        );
        console.log(`File content extracted (text: ${!!fileContent.text}, image: ${!!fileContent.imageData})`);
      }
    } catch (err: any) {
      console.warn(" Could not read uploaded file:", err.message);
    }
  }

  // Build prompt
  const prompt = buildPrompt(
    params.questionTypes,
    params.additionalInstructions,
    fileContent.text
  );

  const parts: any[] = [{ text: prompt }];
  if (fileContent.imageData) {
    parts.push({ inlineData: fileContent.imageData });
  }

  let data;
  let retries = 3;
  while (true) {
    try {
      const response = await axios.post(
        GEMINI_URL,
        {
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": GEMINI_API_KEY,
          },
          timeout: 120_000, 
        }
      );
      data = response.data;
      break;
    } catch (err: any) {
      const status = err.response?.status;
      if ((status === 429 || status === 503 || status === 500) && retries > 0) {
        retries--;
        const delay = (3 - retries) * 2000; 
        console.log(`API error (${status}). Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        throw err;
      }
    }
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from Gemini API");

  return JSON.parse(text);
}
