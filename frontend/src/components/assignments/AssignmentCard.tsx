"use client";

import { useRouter } from "next/navigation";
import { MoreVertical } from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/store/store";
import type { Assignment } from "@/types";

export default function AssignmentCard({ a }: { a: Assignment }) {
  const router = useRouter();
  const deleteAssignment = useAppStore((s) => s.deleteAssignment);

  const assigned = a.createdAt
    ? format(new Date(a.createdAt), "dd-MM-yyyy")
    : "—";
  const due = a.dueDate ? format(new Date(a.dueDate), "dd-MM-yyyy") : "—";

  return (
    <div className="bg-white rounded-xl p-5 flex flex-col justify-between min-h-[120px] hover:shadow-sm transition-shadow">
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <h3
          className="font-bold text-base text-[#1a1a1a] cursor-pointer hover:underline decoration-[#E56820] underline-offset-2 leading-snug"
          onClick={() => router.push(`/assignments/${a._id}`)}
        >
          {a.title || "Untitled Assignment"}
        </h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 rounded-md hover:bg-[#f5f5f5] transition cursor-pointer shrink-0">
              <MoreVertical size={18} className="text-[#737373]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={() => router.push(`/assignments/${a._id}`)}
              className="cursor-pointer"
            >
              View Assignment
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => deleteAssignment(a._id)}
              className="text-red-500 focus:text-red-600 cursor-pointer"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Bottom row */}
      <div className="flex items-center justify-between mt-4 text-xs text-[#737373]">
        <span>
          <span className="font-semibold text-[#1a1a1a]">Assigned on</span> :{" "}
          {assigned}
        </span>
        {a.dueDate && (
          <span>
            <span className="font-semibold text-[#1a1a1a]">Due</span> : {due}
          </span>
        )}
      </div>
    </div>
  );
}
