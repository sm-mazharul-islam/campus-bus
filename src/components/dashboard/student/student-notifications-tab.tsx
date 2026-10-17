"use client";

import React from "react";
import { Bell } from "lucide-react";

interface StudentNotificationsTabProps {
  notifications: any[];
}

export default function StudentNotificationsTab({ notifications }: StudentNotificationsTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-bold text-white text-base">Notification History</h3>
      <div className="flex flex-col gap-3.5">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className="glass-panel p-5 rounded-2xl border border-[#D4AF37]/15 bg-slate-900/60 flex gap-4 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#D4AF37]" />
            <div className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl h-fit">
              <Bell className="h-5 w-5 text-[#D4AF37] animate-swing" />
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-bold text-white text-sm">{notif.title}</h4>
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{notif.message}</p>
            </div>
          </div>
        ))}
        {notifications.length === 0 && (
          <div className="text-center py-16 bg-slate-950/30 rounded-2xl border border-white/5 text-slate-500 text-xs">
            No active transit announcements today
          </div>
        )}
      </div>
    </div>
  );
}
