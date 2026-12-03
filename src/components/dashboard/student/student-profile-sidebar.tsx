"use client";

import React from "react";

interface StudentProfileSidebarProps {
  user: {
    name: string;
    studentId?: string | null;
    department?: string | null;
    batch?: string | null;
  };
  assignedBus: string | null;
}

export default function StudentProfileSidebar({ user, assignedBus }: StudentProfileSidebarProps) {
  return (
    <div className="lg:col-span-1 flex flex-col gap-6">
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4 relative overflow-hidden">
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
            <span className="text-amber-500 font-semibold">{assignedBus || "N/A"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
