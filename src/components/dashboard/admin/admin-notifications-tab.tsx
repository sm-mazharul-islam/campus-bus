"use client";

import React from "react";
import { Bell, CheckCircle, Trash2, Radio } from "lucide-react";

interface AdminNotificationsTabProps {
  notifications: any[];
  notifTitle: string;
  setNotifTitle: (v: string) => void;
  notifMessage: string;
  setNotifMessage: (v: string) => void;
  notifSuccess: boolean;
  onSendNotification: (e: React.FormEvent) => void;
  onDeleteNotification: (notifId: string) => void;
}

export default function AdminNotificationsTab({
  notifications,
  notifTitle,
  setNotifTitle,
  notifMessage,
  setNotifMessage,
  notifSuccess,
  onSendNotification,
  onDeleteNotification,
}: AdminNotificationsTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Broadcast Form */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <div>
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Radio className="h-5 w-5 text-[#D4AF37] animate-pulse" />
            Broadcast Live Transit Announcement
          </h3>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Send an instant schedule or emergency notification. It will be stored in PostgreSQL and pushed live to all student devices.
          </p>
        </div>

        <form onSubmit={onSendNotification} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Alert Heading *</label>
            <input
              type="text"
              placeholder="e.g. Schedule Delay Alert / Examination Extra Route"
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Alert Details *</label>
            <textarea
              placeholder="e.g. Please be informed that Bus 12 is delayed near Choumatha by 10 minutes..."
              rows={4}
              value={notifMessage}
              onChange={(e) => setNotifMessage(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37] resize-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 text-white py-2.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
          >
            <Bell className="h-4 w-4 text-[#D4AF37]" />
            <span>Save to SQL & Push Broadcast</span>
          </button>
        </form>

        {notifSuccess && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="h-4 w-4" />
            <span>Success! Notification persisted in SQL database and broadcasted.</span>
          </div>
        )}
      </div>

      {/* Historical Broadcasts in Database */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div>
            <h3 className="font-bold text-white text-base">Active Broadcast History</h3>
            <p className="text-[10px] text-slate-400">All alerts stored in PostgreSQL database</p>
          </div>
          <span className="text-[10px] font-mono text-[#D4AF37] bg-slate-900 px-2.5 py-1 rounded-lg border border-white/5">
            {notifications.length} Alerts
          </span>
        </div>

        <div className="flex flex-col gap-3 max-h-[420px] overflow-y-auto pr-1">
          {notifications.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs italic">
              No notifications stored in database yet.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="p-3.5 bg-slate-900/60 border border-white/5 rounded-xl flex flex-col gap-2 hover:border-white/10 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-white">{n.title}</h4>
                  <button
                    type="button"
                    onClick={() => onDeleteNotification(n.id)}
                    className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    title="Delete alert from database"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{n.message}</p>
                <div className="text-[9px] font-mono text-slate-500 flex items-center justify-between pt-1 border-t border-white/5">
                  <span>ID: {n.id.slice(0, 8)}...</span>
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
