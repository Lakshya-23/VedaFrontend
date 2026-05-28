"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Filter, Search, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/store";
import EmptyState from "@/components/assignments/EmptyState";
import AssignmentCard from "@/components/assignments/AssignmentCard";

export default function AssignmentsPage() {
  const router = useRouter();
  const { assignments, loading, fetchAssignments } = useAppStore();
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const filtered = assignments.filter((a) =>
    (a.title || "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-[#E56820] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (assignments.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <h1 className="text-xl font-bold text-[#1a1a1a]">Assignments</h1>
        </div>
        <p className="text-sm text-[#737373]">
          Manage and create assignments for your classes.
        </p>
      </div>

      {/* Filter + Search row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <button className="flex items-center gap-2 border border-[#d4d4d4] rounded-lg px-4 py-2 text-sm text-[#737373] hover:bg-white transition cursor-pointer">
          <Filter size={14} />
          Filter By
        </button>
        <div className="relative flex-1 max-w-sm">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a3a3a3]"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Assignment"
            className="pl-9 text-sm border-[#d4d4d4]"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-20">
        {filtered.map((a) => (
          <AssignmentCard key={a._id} a={a} />
        ))}
      </div>

      <div className="hidden lg:flex justify-center fixed bottom-6 left-0 right-0 z-30 pointer-events-none">
        <Button
          onClick={() => router.push("/assignments/create")}
          className="bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white rounded-xl px-8 py-5 text-sm font-semibold shadow-lg pointer-events-auto cursor-pointer"
        >
          <Plus size={16} className="mr-2" />
          Create Assignment
        </Button>
      </div>
    </div>
  );
}
