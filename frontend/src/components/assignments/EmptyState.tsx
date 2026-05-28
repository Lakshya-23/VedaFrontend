"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmptyState() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center py-16 lg:py-24 text-center px-4">
      <div className="mb-8">
        <Image
          src="/NoAssignmentYet.svg"
          alt="No assignments"
          width={260}
          height={220}
          priority
        />
      </div>

      <h2 className="text-xl font-bold text-[#1a1a1a] mb-3">
        No assignments yet
      </h2>
      <p className="text-sm text-[#737373] max-w-md mb-8 leading-relaxed">
        Create your first assignment to start collecting and grading student
        submissions. You can set up rubrics, define marking criteria, and let AI
        assist with grading.
      </p>

      <Button
        onClick={() => router.push("/assignments/create")}
        className="bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white px-6 py-5 rounded-xl text-sm font-semibold cursor-pointer"
      >
        <Plus size={16} className="mr-2" />
        Create Your First Assignment
      </Button>
    </div>
  );
}
