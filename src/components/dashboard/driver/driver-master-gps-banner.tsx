"use client";

import React, { useState } from "react";
import { Radio, CheckCircle2, Pause, Play, Share2, Copy, Check, Navigation, MapPin } from "lucide-react";

interface DriverMasterGpsBannerProps {
  busNumber: string;
  isSharingLiveGPS: boolean;
  onToggleSharing: () => Promise<void>;
  totalUpdatesSent: number;
  lastBroadcastTime: string | null;
  currentSpeed: number;
  assignedRouteName?: string;
  activeStationName?: string;
  activeStationCoords?: { lat: number; lng: number } | null;
  sessionKilometers?: number;
  sessionHours?: number;
}

export default function DriverMasterGpsBanner({
  busNumber,
  isSharingLiveGPS,
  onToggleSharing,
  totalUpdatesSent,
  lastBroadcastTime,
  currentSpeed,
  assignedRouteName,
  activeStationName,
  activeStationCoords,
  sessionKilometers = 0,
  sessionHours = 0,
}: DriverMasterGpsBannerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const trackingUrl = `${window.location.origin}/dashboard/student?bus=${encodeURIComponent(busNumber)}&route=${encodeURIComponent(assignedRouteName || '')}`;
    navigator.clipboard.writeText(trackingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div
      className={`glass-panel p-5 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden ${
        isSharingLiveGPS
          ? "border-emerald-500/40 bg-emerald-500/5 shadow-[0_0_25px_rgba(16,185,129,0.12)]"
          : "border-amber-500/30 bg-amber-500/5"
      }`}
    >
      <div className="flex items-start sm:items-center gap-4 w-full md:w-auto">
        <div
          className={`p-3.5 rounded-2xl border transition-all shrink-0 ${
            isSharingLiveGPS
              ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 animate-pulse-glow"
              : "bg-amber-500/10 border-amber-500/25 text-amber-400"
          }`}
        >
          <Radio className={`h-7 w-7 ${isSharingLiveGPS ? "animate-pulse" : ""}`} />
        </div>

        <div className="flex flex-col gap-1 w-full">
          <div className="flex items-center gap-2 flex-wrap">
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
              <span>{isSharingLiveGPS ? "SIMULATING LIVE GPS" : "SHARING STOPPED"}</span>
            </span>
          </div>

          <p className="text-xs text-slate-300">
            {assignedRouteName ? (
              <span className="font-semibold text-amber-300">Line: {assignedRouteName}</span>
            ) : (
              "Assigned to Campus Transit Line"
            )}
            {" • "}
            {isSharingLiveGPS
              ? "Students are actively tracking your live station movements in real time."
              : "GPS broadcast paused. Pinned at last station coordinates."}
          </p>

          {/* Real-Time Simulator Status Bar */}
          <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 mt-1 flex-wrap">
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Real-Time Speed: <b>{currentSpeed} km/h</b></span>
            </span>

            {activeStationName && (
              <span className="flex items-center gap-1 text-sky-400 font-bold">
                <MapPin className="h-3.5 w-3.5" />
                <span>Station: <b>{activeStationName}</b></span>
              </span>
            )}

            {activeStationCoords && (
              <span className="text-slate-500">
                ({activeStationCoords.lat.toFixed(4)}, {activeStationCoords.lng.toFixed(4)})
              </span>
            )}

            <span>• Odometer: <b>{sessionKilometers.toFixed(1)} km</b></span>
            <span>• Drive Time: <b>{sessionHours.toFixed(2)} hrs</b></span>
            {lastBroadcastTime && <span>• Broadcast: <b>{lastBroadcastTime}</b></span>}
          </div>
        </div>
      </div>

      {/* Action Buttons: Share Link & Start/Stop */}
      <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-end">
        <button
          type="button"
          onClick={handleCopyLink}
          className="px-4 py-3 rounded-2xl text-xs font-bold bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
          title="Copy live tracking link for passengers to follow this bus"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              <span className="text-emerald-400">Link Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-[#D4AF37]" />
              <span>Share Live Link</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleSharing}
          className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-300 shadow-xl flex items-center justify-center gap-2.5 shrink-0 select-none cursor-pointer active:scale-95 ${
            isSharingLiveGPS
              ? "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-red-500/20 border border-rose-400/30"
              : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/25 border border-emerald-400/40 animate-pulse-glow"
          }`}
        >
          {isSharingLiveGPS ? (
            <>
              <Pause className="h-4 w-4 fill-current" />
              <span>Pause Live GPS</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Start Live GPS</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
