"use client";

import React from "react";
import { Bell, CheckCircle } from "lucide-react";

interface AdminNotificationsTabProps {
  notifTitle: string;
  setNotifTitle: (v: string) => void;
  notifMessage: string;
  setNotifMessage: (v: string) => void;
  notifSuccess: boolean;
  onSendNotification: (e: React.FormEvent) => void;
}

export default function AdminNotificationsTab({
  notifTitle,
  setNotifTitle,
  notifMessage,
  setNotifMessage,
  notifSuccess,
  onSendNotification,
}: AdminNotificationsTabProps) {
  return (
    <div className="glass-panel p-8 rounded-2xl border border-white/5 max-w-xl mx-auto w-full flex flex-col gap-5">
      <div>
        <h3 className="font-bold text-white text-base">Broadcast System Alert</h3>
        <p className="text-[10px] text-slate-400 mt-0.5">Send a real-time schedule notification alert to all students</p>
      </div>

      <form onSubmit={onSendNotification} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Alert Heading</label>
          <input
            type="text"
            placeholder="e.g. Schedule Delay Alert"
            value={notifTitle}
            onChange={(e) => setNotifTitle(e.target.value)}
            className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Alert Details</label>
          <textarea
            placeholder="e.g. Please be informed that Bus 12 is delayed near Sagardi crossing..."
            rows={4}
            value={notifMessage}
            onChange={(e) => setNotifMessage(e.target.value)}
            className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none resize-none"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 text-white py-2.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
        >
          <Bell className="h-4 w-4 text-[#D4AF37]" />
          <span>Broadcast FCM Announcement</span>
        </button>
      </form>

      {notifSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span>Success! Alert has been pushed to the Notification Center.</span>
        </div>
      )}
    </div>
  );
}
