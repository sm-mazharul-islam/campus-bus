"use client";

import React from "react";
import { Radio, CheckCircle2, Pause, Play } from "lucide-react";

interface DriverMasterGpsBannerProps {
  busNumber: string;
  isSharingLiveGPS: boolean;
  onToggleSharing: () => Promise<void>;
  totalUpdatesSent: number;
  lastBroadcastTime: string | null;
  currentSpeed: number;
}

export default function DriverMasterGpsBanner({
  busNumber,
  isSharingLiveGPS,
  onToggleSharing,
  totalUpdatesSent,
  lastBroadcastTime,
  currentSpeed,
}: DriverMasterGpsBannerProps) {
  return (
    <div
      className={`glass-panel p-5 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden ${
        isSharingLiveGPS
          ? "border-emerald-500/40 bg-emerald-500/5 shadow-[0_0_25px_rgba(16,185,129,0.12)]"
          : "border-amber-500/30 bg-amber-500/5"
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            isSharingLiveGPS
              ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 animate-pulse-glow"
              : "bg-amber-500/10 border-amber-500/25 text-amber-400"
          }`}
        >
          <Radio className={`h-7 w-7 ${isSharingLiveGPS ? "animate-pulse" : ""}`} />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-base font-black text-white">
              Fleet GPS Broadcast: {busNumber}
            </span>
            <span
              className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${
                isSharingLiveGPS
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-amber-500/15 text-amber-300 border-amber-500/30"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isSharingLiveGPS ? "bg-emerald-400 animate-ping" : "bg-amber-400"
                }`}
              />
              <span>{isSharingLiveGPS ? "BROADCASTING LIVE GPS" : "SHARING STOPPED"}</span>
            </span>
          </div>

          <p className="text-xs text-slate-300">
            {isSharingLiveGPS
              ? "All students are actively seeing this bus move in real time on their interactive maps."
              : "Your live GPS sharing is paused. Students currently see your last known pinned location."}
          </p>

          {/* Live Telemetry Stats Bar */}
          {isSharingLiveGPS && (
            <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400 mt-1 flex-wrap">
              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Auto-updating every 3s</span>
              </span>
              <span>• Updates transmitted: <b>{totalUpdatesSent}</b></span>
              {lastBroadcastTime && <span>• Last broadcast: <b>{lastBroadcastTime}</b></span>}
              <span>• Current Speed: <b>{currentSpeed} km/h</b></span>
            </div>
          )}
        </div>
      </div>

      {/* Master Start / Stop Button */}
      <button
        type="button"
        onClick={onToggleSharing}
        className={`px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-300 shadow-xl flex items-center justify-center gap-2.5 shrink-0 select-none cursor-pointer active:scale-95 ${
          isSharingLiveGPS
            ? "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-red-500/20 border border-rose-400/30"
            : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/25 border border-emerald-400/40 animate-pulse-glow"
        }`}
      >
        {isSharingLiveGPS ? (
          <>
            <Pause className="h-4 w-4 fill-current" />
            <span>Stop Sharing Live GPS</span>
          </>
        ) : (
          <>
            <Play className="h-4 w-4 fill-current" />
            <span>Start Sharing Live GPS</span>
          </>
        )}
      </button>
    </div>
  );
}
