"use client";

import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  Home,
  Users,
  FileText,
  Monitor,
  Clock,
  Settings,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/store";

const nav = [
  { label: "Home", icon: Home, href: "#" },
  { label: "My Groups", icon: Users, href: "#" },
  { label: "Assignments", icon: FileText, href: "/assignments" },
  { label: "AI Teacher's Toolkit", icon: Monitor, href: "#" },
  { label: "My Library", icon: Clock, href: "#" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const count = useAppStore((s) => s.assignments.length);

  return (
    <aside className="hidden lg:flex flex-col w-[272px] min-w-[272px] bg-white h-[calc(100vh-32px)] my-4 ml-4 rounded-lg sticky top-4 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
      <div className="px-6 pt-6 pb-4">
        <Image src="/icon.svg" alt="VedaAI" width={130} height={36} priority />
      </div>

      {/* Create Assignment */}
      <div className="px-4 mb-4">
        <div className="p-[2px] rounded-[32px] bg-gradient-to-b from-[#E56820] to-[#D45E3E]">
          <button
            onClick={() => router.push("/assignments/create")}
            className="w-full flex items-center justify-center gap-2 rounded-[30px] bg-[#1a1a1a] px-4 py-3 text-white text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          >
            <Sparkles size={16} />
            Create Assignment
          </button>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5">
        {nav.map((item) => {
          const active =
            item.href !== "#" && pathname.startsWith(item.href);
          return (
            <button
              key={item.label}
              onClick={() => item.href !== "#" && router.push(item.href)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${active
                  ? "bg-[#f5f5f5] font-semibold text-[#1a1a1a]"
                  : "text-[#737373] hover:bg-[#fafafa]"
                }`}
            >
              <item.icon size={18} strokeWidth={active ? 2.2 : 1.8} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.label === "Assignments" && count > 0 && (
                <Badge className="bg-[#E56820] hover:bg-[#D45E3E] text-white text-[10px] px-2 py-0 min-w-[20px] h-5 flex items-center justify-center rounded-full">
                  {count}
                </Badge>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-3 mb-2">
        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-[#737373] hover:bg-[#fafafa] transition-colors cursor-pointer">
          <Settings size={18} strokeWidth={1.8} />
          Settings
        </button>
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-center gap-3 rounded-xl bg-[#f5f5f5] p-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-white font-bold text-xs shrink-0">
            DPS
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-[#1a1a1a] truncate">
              Delhi Public School
            </p>
            <p className="text-xs text-[#737373] truncate">
              Bokaro Steel City
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
