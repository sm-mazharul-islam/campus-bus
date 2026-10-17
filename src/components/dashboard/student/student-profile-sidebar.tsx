"use client";

import React from "react";
import { Compass, MessageSquare, Bell } from "lucide-react";

interface StudentProfileSidebarProps {
  user: {
    name: string;
    studentId?: string | null;
    department?: string | null;
    batch?: string | null;
  };
  assignedBus: string | null;
  activeTab: "track" | "ai-chat" | "notifications";
  setActiveTab: (tab: "track" | "ai-chat" | "notifications") => void;
  notificationsCount: number;
}

export default function StudentProfileSidebar({
  user,
  assignedBus,
  activeTab,
  setActiveTab,
  notificationsCount,
}: StudentProfileSidebarProps) {
  return (
    <div className="lg:col-span-1 flex flex-col gap-6">
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#D4AF37]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#003087] to-[#D4AF37] p-0.5 flex items-center justify-center font-bold text-white text-lg">
            {user.name.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold text-white">{user.name}</h3>
            <p className="text-xs text-slate-400">Student Profile</p>
          </div>
        </div>

        <hr className="border-white/5" />

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block mb-0.5">Student ID</span>
            <span className="font-mono text-white font-medium">{user.studentId || "N/A"}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Department</span>
            <span className="text-white font-medium">{user.department || "N/A"}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Batch</span>
            <span className="text-white font-medium">{user.batch || "N/A"}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Assigned Bus</span>
            <span className="text-amber-400 font-semibold">{assignedBus || "N/A"}</span>
          </div>
        </div>
      </div>

      {/* Quick Tabs Menu */}
      <div className="glass-panel p-2 rounded-2xl border border-white/5 flex flex-col gap-1">
        <button
          onClick={() => setActiveTab("track")}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
            activeTab === "track"
              ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-lg"
              : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
          }`}
        >
          <Compass className="h-4.5 w-4.5 text-[#D4AF37]" />
          <span>Live Map Tracker</span>
        </button>

        <button
          onClick={() => setActiveTab("ai-chat")}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
            activeTab === "ai-chat"
              ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-lg"
              : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
          }`}
        >
          <MessageSquare className="h-4.5 w-4.5 text-[#D4AF37]" />
          <span>AI Chat Assistant</span>
        </button>

        <button
          onClick={() => setActiveTab("notifications")}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative ${
            activeTab === "notifications"
              ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-lg"
              : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
          }`}
        >
          <Bell className="h-4.5 w-4.5 text-[#D4AF37]" />
          <span>Notification Center</span>
          {notificationsCount > 0 && (
            <span className="absolute right-3 w-5 h-5 bg-[#D4AF37] text-slate-950 text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg animate-pulse">
              {notificationsCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
