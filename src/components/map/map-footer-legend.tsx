"use client";

import React from "react";

export default function MapFooterLegend() {
  return (
    <div className="map-cockpit-footer p-2.5 bg-slate-950/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 z-20 font-mono transition-colors duration-300 shrink-0">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span>Pickup (A)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <span>Destination (B)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
          <span>Campus Stop</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
          <span>My Location</span>
        </div>
      </div>

      <div className="text-slate-500">
        Tiles &copy; OpenStreetMap contributors
      </div>
    </div>
  );
}
