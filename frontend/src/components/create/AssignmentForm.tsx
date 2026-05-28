"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { format } from "date-fns";
import {
  CloudUpload,
  X,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  Mic,
  CalendarIcon,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useAppStore } from "@/store/store";
import { QUESTION_TYPE_OPTIONS } from "@/types";
import type { QuestionType } from "@/types";

export default function AssignmentForm() {
  const router = useRouter();
  const { formData, updateForm, submitAssignment, resetForm } = useAppStore();
  const [submitting, setSubmitting] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  /* File drop zone */
  const onDrop = useCallback(
    (files: File[]) => {
      if (files[0]) updateForm({ file: files[0] });
    },
    [updateForm]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "application/pdf": [".pdf"],
      "text/plain": [".txt"],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  /* Question types helpers */
  const qTypes = formData.questionTypes;

  const updateQT = (idx: number, patch: Partial<QuestionType>) => {
    const next = [...qTypes];
    next[idx] = { ...next[idx], ...patch };
    updateForm({ questionTypes: next });
  };

  const removeQT = (idx: number) =>
    updateForm({ questionTypes: qTypes.filter((_, i) => i !== idx) });

  const addQT = () =>
    updateForm({
      questionTypes: [
        ...qTypes,
        { type: "Short Questions", count: 3, marksEach: 2 },
      ],
    });

  const totalQ = qTypes.reduce((s, q) => s + q.count, 0);
  const totalM = qTypes.reduce((s, q) => s + q.count * q.marksEach, 0);

  const handleSubmit = async () => {
    if (!formData.dueDate || qTypes.length === 0) return;
    setSubmitting(true);
    try {
      const id = await submitAssignment();
      router.push(`/assignments/${id}`);
    } catch (e) {
      console.error(e);
      setSubmitting(false);
    }
  };

  const usedTypes = new Set(qTypes.map((q) => q.type));

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <div className="flex-1 h-1 rounded-full bg-[#1a1a1a]" />
        <div className="flex-1 h-1 rounded-full bg-[#d4d4d4]" />
      </div>

      {/* Card */}
      <div className="bg-white shadow-[0_2px_16px_rgba(0,0,0,0.04)] rounded-[32px] p-6 lg:p-8">
        <h2 className="text-lg font-bold text-[#1a1a1a] mb-1">
          Assignment Details
        </h2>
        <p className="text-sm text-[#737373] mb-6">
          Basic information about your assignment
        </p>

        {/* File upload  */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-[24px] bg-[#f9f9f9] p-6 text-center cursor-pointer transition-colors mb-2 ${
            isDragActive
              ? "border-[#E56820] bg-orange-50/40"
              : formData.file
              ? "border-[#d4d4d4]"
              : "border-[#d4d4d4] hover:border-[#a3a3a3]"
          }`}
        >
          <input {...getInputProps()} />
          {formData.file ? (
            <div className="flex items-center justify-center gap-3">
              <FileText size={20} className="text-[#E56820]" />
              <span className="text-sm font-medium text-[#1a1a1a]">
                {formData.file.name}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateForm({ file: null });
                }}
                className="p-0.5 hover:bg-[#f0f0f0] rounded cursor-pointer"
              >
                <X size={14} className="text-[#737373]" />
              </button>
            </div>
          ) : (
            <>
              <CloudUpload
                size={28}
                className="mx-auto mb-2 text-[#737373]"
              />
              <p className="text-sm font-medium text-[#1a1a1a] mb-1">
                Choose a file or drag &amp; drop it here
              </p>
              <p className="text-xs text-[#a3a3a3] mb-3">
                JPEG, PNG, upto 10MB
              </p>
              <span className="inline-block bg-[#f5f5f5] rounded-full px-5 py-2 text-xs font-semibold text-[#1a1a1a]">
                Browse Files
              </span>
            </>
          )}
        </div>
        <p className="text-xs text-[#a3a3a3] mb-6">
          Upload images of your preferred document/image
        </p>

        <label className="block text-sm font-semibold text-[#1a1a1a] mb-2">
          Due Date
        </label>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <button className="w-full flex items-center justify-between border border-[#e5e5e5] bg-[#f9f9f9] rounded-full px-4 py-3 text-sm text-left transition cursor-pointer mb-6">
              <span className={formData.dueDate ? "text-[#1a1a1a]" : "text-[#a3a3a3]"}>
                {formData.dueDate
                  ? format(formData.dueDate, "dd-MM-yyyy")
                  : "DD-MM-YYYY"}
              </span>
              <CalendarIcon size={16} className="text-[#737373]" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={formData.dueDate}
              onSelect={(d) => {
                updateForm({ dueDate: d });
                setCalendarOpen(false);
              }}
              disabled={(date) => date < new Date()}
            />
          </PopoverContent>
        </Popover>

        <label className="block text-sm font-semibold text-[#1a1a1a] mb-3">
          Question Type
        </label>

        {/* Header row */}
        <div className="hidden lg:grid grid-cols-[1fr_120px_120px] gap-4 text-xs font-medium text-[#1a1a1a] mb-2 px-6">
          <span />
          <span className="text-center">No. of Questions</span>
          <span className="text-center">Marks</span>
        </div>

        {qTypes.map((qt, i) => (
          <div
            key={i}
            className="flex flex-col lg:grid lg:grid-cols-[1fr_120px_120px] gap-4 lg:items-center bg-[#f9f9f9] border border-[#f0f0f0] rounded-[24px] lg:rounded-full p-4 lg:px-6 lg:py-2.5 mb-3 transition-shadow hover:shadow-sm"
          >
       
            <div className="flex items-center justify-between lg:pr-8">
              <Select
                value={qt.type}
                onValueChange={(v) => updateQT(i, { type: v })}
              >
                <SelectTrigger className="w-auto text-sm border-0 shadow-none p-0 h-auto font-medium text-[#1a1a1a] focus:ring-0 bg-transparent">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUESTION_TYPE_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt}
                      value={opt}
                      disabled={usedTypes.has(opt) && opt !== qt.type}
                    >
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <button
                onClick={() => removeQT(i)}
                className="p-1 hover:bg-[#f0f0f0] rounded-full cursor-pointer transition-colors"
              >
                <X size={16} className="text-[#1a1a1a]" />
              </button>
            </div>

            <div className="flex items-center bg-white lg:bg-transparent lg:contents rounded-xl p-3 lg:p-0 mt-2 lg:mt-0">
              
              <div className="flex-1 lg:flex-none flex flex-col lg:flex-row items-center justify-center gap-2">
                <span className="lg:hidden text-[11px] font-medium text-[#1a1a1a]">No. of Questions</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      updateQT(i, { count: Math.max(1, qt.count - 1) })
                    }
                    className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#1a1a1a] shadow-sm hover:opacity-80 cursor-pointer transition-opacity"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-5 text-center text-sm font-semibold text-[#1a1a1a]">
                    {qt.count}
                  </span>
                  <button
                    onClick={() => updateQT(i, { count: qt.count + 1 })}
                    className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#1a1a1a] shadow-sm hover:opacity-80 cursor-pointer transition-opacity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {/* Marks stepper */}
              <div className="flex-1 lg:flex-none flex flex-col lg:flex-row items-center justify-center gap-2">
                <span className="lg:hidden text-[11px] font-medium text-[#1a1a1a]">Marks</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      updateQT(i, { marksEach: Math.max(1, qt.marksEach - 1) })
                    }
                    className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#1a1a1a] shadow-sm hover:opacity-80 cursor-pointer transition-opacity"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-5 text-center text-sm font-semibold text-[#1a1a1a]">
                    {qt.marksEach}
                  </span>
                  <button
                    onClick={() => updateQT(i, { marksEach: qt.marksEach + 1 })}
                    className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#1a1a1a] shadow-sm hover:opacity-80 cursor-pointer transition-opacity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

            </div>
          </div>
        ))}

        {/* Add type */}
        <button
          onClick={addQT}
          className="flex items-center gap-3 text-sm font-semibold text-[#1a1a1a] mb-6 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-7 h-7 rounded-full bg-[#1a1a1a] text-white flex items-center justify-center">
            <Plus size={16} />
          </div>
          Add Question Type
        </button>

        <div className="text-right text-sm text-[#737373] space-y-0.5 mb-6">
          <p>
            Total Questions :{" "}
            <span className="font-semibold text-[#1a1a1a]">{totalQ}</span>
          </p>
          <p>
            Total Marks :{" "}
            <span className="font-semibold text-[#1a1a1a]">{totalM}</span>
          </p>
        </div>

        {/*  Additional instructions  */}
        <label className="block text-sm font-semibold text-[#1a1a1a] mb-2">
          Additional Information (For better output)
        </label>
        <div className="relative mb-2">
          <Textarea
            value={formData.additionalInstructions}
            onChange={(e) =>
              updateForm({ additionalInstructions: e.target.value })
            }
            placeholder="e.g Generate a question paper for 3 hour exam duration…"
            className="min-h-[80px] pr-10 text-sm resize-none bg-[#f9f9f9] border-[#e5e5e5] rounded-xl"
          />
          <Mic
            size={16}
            className="absolute bottom-3 right-3 text-[#a3a3a3]"
          />
        </div>
      </div>

      {/*  Navigation buttons  */}
      <div className="flex items-center justify-between mt-6">
        <Button
          variant="outline"
          onClick={() => {
            resetForm();
            router.push("/assignments");
          }}
          className="rounded-xl px-6 py-5 text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft size={14} className="mr-2" />
          Previous
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!formData.dueDate || qTypes.length === 0 || submitting}
          className="bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white rounded-xl px-6 py-5 text-sm font-semibold cursor-pointer disabled:opacity-50"
        >
          {submitting ? "Creating…" : "Next"}
          {!submitting && <ArrowRight size={14} className="ml-2" />}
        </Button>
      </div>
    </div>
  );
}
