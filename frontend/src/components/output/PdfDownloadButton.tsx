"use client";

import { BlobProvider } from "@react-pdf/renderer";
import { Download } from "lucide-react";
import PdfDocument from "./PdfDocument";

export default function PdfDownloadButton({
  paper,
  schoolName,
  maxMarks,
  title,
}: {
  paper: any;
  schoolName?: string;
  maxMarks?: number;
  title?: string;
}) {
  return (
    <BlobProvider
      document={
        <PdfDocument paper={paper} schoolName={schoolName || "VedaAI School"} maxMarks={maxMarks || 100} />
      }
    >
      {({ url, loading: pdfLoading }) => (
        <a
          href={url || "#"}
          download={`${title || "QuestionPaper"}.pdf`}
          className={`inline-flex items-center gap-2 border border-white/20 rounded-lg px-4 py-2 text-sm font-medium hover:bg-white/10 transition ${
            pdfLoading ? "opacity-50 pointer-events-none" : ""
          }`}
        >
          <Download size={14} />
          {pdfLoading ? "Generating PDF…" : "Download as PDF"}
        </a>
      )}
    </BlobProvider>
  );
}
