"use client";

import React from "react";
import { Activity, Route } from "lucide-react";

interface StudentProfileSidebarProps {
  user: {
    name: string;
    studentId?: string | null;
    department?: string | null;
    batch?: string | null;
  };
  assignedBus: string | null;
  activeBuses?: number;
  totalRoutes?: number;
}

export default function StudentProfileSidebar({
  user,
  assignedBus,
  activeBuses = 0,
  totalRoutes = 0,
}: StudentProfileSidebarProps) {
  return (
    <div className="lg:col-span-1 flex flex-col gap-4 xl:h-full xl:min-h-0">
      <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#D4AF37]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#003087] to-[#D4AF37] p-0.5 flex items-center justify-center font-bold text-white text-lg">
            {user.name.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold dash-heading">{user.name}</h3>
            <p className="text-xs dash-muted">Student Profile</p>
          </div>
        </div>

        <hr className="border-white/5" />

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="dash-muted block mb-0.5">Student ID</span>
            <span className="font-mono dash-heading font-medium">{user.studentId || "N/A"}</span>
          </div>
          <div>
            <span className="dash-muted block mb-0.5">Department</span>
            <span className="dash-heading font-medium">{user.department || "N/A"}</span>
          </div>
          <div>
            <span className="dash-muted block mb-0.5">Batch</span>
            <span className="dash-heading font-medium">{user.batch || "N/A"}</span>
          </div>
          <div>
            <span className="dash-muted block mb-0.5">Assigned Bus</span>
            <span className="text-[#D4AF37] font-semibold">{assignedBus || "N/A"}</span>
          </div>
        </div>
      </div>

      <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col gap-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#003087]/20 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#D4AF37]" />
          <h4 className="text-xs font-bold uppercase tracking-wider dash-heading">Live Network</h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#D4AF37]/20 bg-[#D4AF37]/5 px-3 py-2.5">
            <p className="text-xl font-bold text-[#D4AF37] leading-none">{activeBuses}</p>
            <p className="mt-1 text-[10px] font-medium dash-muted">Active Buses</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <p className="text-xl font-bold dash-heading leading-none">{totalRoutes}</p>
            <p className="mt-1 text-[10px] font-medium dash-muted">Transit Lines</p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-[10px] dash-muted">
          <Route className="h-3 w-3 text-[#D4AF37]" />
          Select a bus or open the route finder to plan your trip.
        </p>
      </div>
    </div>
  );
}
