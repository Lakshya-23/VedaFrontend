"use client";

import type { GeneratedPaper } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const diffColor: Record<string, string> = {
  Easy: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Moderate: "bg-amber-100 text-amber-700 border-amber-200",
  Challenging: "bg-rose-100 text-rose-700 border-rose-200",
};

interface Props {
  paper: GeneratedPaper;
  schoolName: string;
  maxMarks: number;
}

export default function QuestionPaper({ paper, schoolName, maxMarks }: Props) {
  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 lg:p-12 max-w-3xl mx-auto shadow-sm print:shadow-none">
      {/* School header */}
      <div className="text-center mb-4">
        <h1 className="text-xl font-bold text-[#1a1a1a] mb-1">
          {schoolName}
        </h1>
        <p className="text-sm font-semibold">Subject: {paper.subject}</p>
        <p className="text-sm font-semibold">Class: {paper.className}</p>
      </div>

      <Separator className="mb-4" />

      <div className="flex justify-between text-sm mb-3">
        <span>
          <strong>Time Allowed:</strong> {paper.timeAllowed}
        </span>
        <span>
          <strong>Maximum Marks:</strong> {maxMarks}
        </span>
      </div>

      <p className="text-sm italic text-[#737373] mb-4">
        All questions are compulsory unless stated otherwise.
      </p>

      {/*  Student info */}
      <div className="space-y-2 mb-8 text-sm">
        <p>
          <strong>Name:</strong>{" "}
          <span className="inline-block w-48 border-b border-[#1a1a1a]" />
        </p>
        <p>
          <strong>Roll Number:</strong>{" "}
          <span className="inline-block w-40 border-b border-[#1a1a1a]" />
        </p>
        <p>
          <strong>Class:</strong> {paper.className}{" "}
          <strong className="ml-4">Section:</strong>{" "}
          <span className="inline-block w-24 border-b border-[#1a1a1a]" />
        </p>
      </div>

      {/* Sections  */}
      {paper.sections.map((sec, si) => (
        <div key={si} className="mb-8">
          <h2 className="text-center text-lg font-bold text-[#1a1a1a] mb-1">
            {sec.title}
          </h2>
          <p className="text-center text-sm font-semibold mb-0.5">
            {sec.heading}
          </p>
          <p className="text-center text-xs italic text-[#737373] mb-4">
            {sec.instruction}
          </p>

          <ol className="space-y-3">
            {sec.questions.map((q) => (
              <li key={q.number} className="text-sm leading-relaxed">
                <span className="font-semibold mr-1">{q.number}.</span>
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1.5 py-0 mr-2 rounded ${
                    diffColor[q.difficulty] || ""
                  }`}
                >
                  {q.difficulty}
                </Badge>
                {q.text}{" "}
                <span className="text-[#737373]">[{q.marks} Marks]</span>
              </li>
            ))}
          </ol>
        </div>
      ))}

      <p className="text-center text-sm font-bold text-[#1a1a1a] mt-6 mb-8">
        End of Question Paper
      </p>

      {/* Answer Key  */}
      {paper.answerKey && paper.answerKey.length > 0 && (
        <>
          <Separator className="mb-4" />
          <h3 className="text-base font-bold mb-4">Answer Key:</h3>
          <ol className="space-y-3 text-sm leading-relaxed">
            {paper.answerKey.map((ak) => (
              <li key={ak.number}>
                <span className="font-semibold mr-1">{ak.number}.</span>
                <span className="whitespace-pre-line">{ak.answer}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
