"use client";

import AssignmentForm from "@/components/create/AssignmentForm";

export default function CreateAssignmentPage() {
  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <div className="w-2.5 h-2.5 rounded-full bg-[#22c55e] ring-4 ring-green-100/80" />
        <h1 className="text-xl font-bold text-[#1a1a1a]">
          Create Assignment
        </h1>
      </div>
      <p className="text-sm text-[#737373] mb-6">
        Set up a new assignment for your students
      </p>

      <AssignmentForm />
    </div>
  );
}
