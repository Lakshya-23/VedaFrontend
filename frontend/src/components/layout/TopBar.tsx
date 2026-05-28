"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, LayoutGrid, Bell, ChevronDown, Sparkles } from "lucide-react";
import Image from "next/image";

export default function TopBar() {
  const pathname = usePathname();
  const router = useRouter();

  const isOutput = /^\/assignments\/[a-f0-9]+$/i.test(pathname);
  const isCreate = pathname === "/assignments/create";

  const label = isOutput ? "Create New" : "Assignment";
  const icon = isOutput ? (
    <Sparkles size={16} className="text-[#737373]" />
  ) : (
    <LayoutGrid size={16} className="text-[#737373]" />
  );

  const handleBack = () => {
    if (isOutput) {
      router.push("/assignments/create");
    } else {
      router.push("/assignments");
    }
  };

  return (
    <div className="hidden lg:block px-4 pt-4 pb-2">
      <header className="flex items-center justify-between px-6 py-3 bg-white rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
       
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-1 rounded-full hover:bg-[#f0f0f0] transition cursor-pointer"
          >
            <ArrowLeft size={18} className="text-[#1a1a1a]" />
          </button>

          <span className="w-px h-4 bg-[#e5e5e5] mx-1" />

          <span className="text-sm text-[#737373] font-medium">{label}</span>
        </div>

        <div className="flex items-center gap-5">
          <button className="relative p-1 hover:bg-[#f0f0f0] rounded-full transition cursor-pointer">
            <Bell size={20} className="text-[#1a1a1a]" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#ff4d4f] rounded-full border border-white" />
          </button>

          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-white text-xs font-bold">
              JD
            </div>
            <span className="text-sm font-semibold text-[#1a1a1a]">John Doe</span>
            <ChevronDown size={16} className="text-[#1a1a1a]" />
          </div>
        </div>
      </header>
    </div>
  );
}
