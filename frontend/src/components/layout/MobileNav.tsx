"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, FileText, Clock, Monitor, Plus, Bell, Menu } from "lucide-react";
import Image from "next/image";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import Sidebar from "./Sidebar";

const tabs = [
  { label: "Home", icon: Home, href: "#" },
  { label: "Assignments", icon: FileText, href: "/assignments" },
  { label: "Library", icon: Clock, href: "#" },
  { label: "AI Toolkit", icon: Monitor, href: "#" },
];

export default function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <>
      {/* Mobile top bar  */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white sticky top-0 z-40">
        <Image src="/icon.svg" alt="VedaAI" width={100} height={28} priority />
        <div className="flex items-center gap-3">
          <button className="relative p-1 cursor-pointer">
            <Bell size={18} className="text-[#1a1a1a]" />
            <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
          </button>
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-white text-[10px] font-bold">
            JD
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <button className="p-1 cursor-pointer">
                <Menu size={20} className="text-[#1a1a1a]" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[272px]">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <SheetDescription className="sr-only">Access different sections of the app</SheetDescription>
              <Sidebar />
            </SheetContent>
          </Sheet>
        </div>
      </header>



      {/* Bottom tab bar  */}
      <nav className="lg:hidden fixed bottom-3 left-4 right-4 z-40 bg-[#1a1a1a] rounded-3xl flex items-center justify-around px-2 py-2 shadow-xl">
        {tabs.map((t) => {
          const active = t.href !== "#" && pathname.startsWith(t.href);
          return (
            <button
              key={t.label}
              onClick={() => t.href !== "#" && router.push(t.href)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors cursor-pointer ${active ? "text-white" : "text-[#737373]"
                }`}
            >
              <t.icon size={18} />
              <span className="text-[10px] font-medium">{t.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
