"use client";

import { useEffect, useState, use } from "react";
import dynamic from "next/dynamic";
import { Download, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/store";
import { getSocket } from "@/lib/socket";
import QuestionPaper from "@/components/output/QuestionPaper";

/* lazy load react-pdf */
const PdfDownloadButton = dynamic(
  () => import("@/components/output/PdfDownloadButton"),
  { ssr: false }
);

export default function OutputPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { current, currentLoading, fetchAssignment, setCurrent, regenerate } =
    useAppStore();
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    fetchAssignment(id);
  }, [id, fetchAssignment]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit("join", id);

    const onStatus = (d: any) => {
      if (d.id === id && current) {
        setCurrent({ ...current, status: d.status });
      }
    };
    const onCompleted = (d: any) => {
      if (d.id === id) {
        setCurrent(d.assignment);
        setRegenerating(false);
      }
    };

    socket.on("status", onStatus);
    socket.on("completed", onCompleted);

    return () => {
      socket.off("status", onStatus);
      socket.off("completed", onCompleted);
    };
  }, [id, current, setCurrent]);

  const handleRegenerate = async () => {
    setRegenerating(true);
    await regenerate(id);
  };

  if (currentLoading || !current) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-[#E56820] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isReady = current.status === "completed" && current.generatedPaper;
  const isFailed = current.status === "failed";
  const isProcessing =
    current.status === "pending" || current.status === "processing";

  return (
    <div className="max-w-3xl mx-auto">
      {/* Processing state */}
      {isProcessing && (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <Loader2 size={36} className="animate-spin text-[#E56820] mb-4" />
          <h2 className="text-lg font-bold text-[#1a1a1a] mb-2">
            Generating your question paper…
          </h2>
          <p className="text-sm text-[#737373] max-w-md">
            Our AI is crafting a customized assessment based on your uploaded
            material and preferences. This usually takes 15-30 seconds.
          </p>
        </div>
      )}

      {/* Failed state  */}
      {isFailed && (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <p className="text-lg font-bold text-[#1a1a1a] mb-2">
            Generation failed
          </p>
          <p className="text-sm text-[#737373] mb-6">
            Something went wrong. Please try regenerating.
          </p>
          <Button
            onClick={handleRegenerate}
            className="bg-[#1a1a1a] text-white rounded-xl px-6 py-5 cursor-pointer"
          >
            <RefreshCw size={14} className="mr-2" />
            Regenerate
          </Button>
        </div>
      )}

      {/* Completed state */}
      {isReady && current.generatedPaper && (
        <>
          <div className="bg-[#1a1a1a] text-white rounded-2xl p-5 mb-6">
            <p className="text-sm leading-relaxed mb-4">
              {current.generatedPaper.aiSummary}
            </p>

            <div className="flex flex-wrap gap-3">
              <PdfDownloadButton
                paper={current.generatedPaper}
                schoolName={current.schoolName}
                maxMarks={current.maxMarks}
                title={current.title}
              />

              {/* Regenerate */}
              <Button
                variant="ghost"
                onClick={handleRegenerate}
                disabled={regenerating}
                className="text-white hover:bg-white/10 rounded-lg px-4 py-2 text-sm cursor-pointer"
              >
                <RefreshCw
                  size={14}
                  className={`mr-2 ${regenerating ? "animate-spin" : ""}`}
                />
                {regenerating ? "Regenerating…" : "Regenerate"}
              </Button>
            </div>
          </div>
          <QuestionPaper
            paper={current.generatedPaper}
            schoolName={current.schoolName}
            maxMarks={current.maxMarks}
          />
        </>
      )}
    </div>
  );
}
