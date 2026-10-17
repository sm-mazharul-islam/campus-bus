"use client";

import React from "react";
import { Compass, ShieldAlert } from "lucide-react";

interface DriverSosPanelProps {
  myBus: any | null;
  onSOSAlert: () => void;
}

export default function DriverSosPanel({ myBus, onSOSAlert }: DriverSosPanelProps) {
  return (
    <>
      {/* OpenStreetMap Verification Card */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#D4AF37]" />
          <h4 className="font-bold text-white text-sm">OpenStreetMap Verification</h4>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Verify that your published coordinates are publicly viewable on OpenStreetMap without paid APIs.
        </p>
        {myBus && (
          <a
            href={`https://www.openstreetmap.org/?mlat=${myBus.currentLat}&mlon=${myBus.currentLng}#map=16/${myBus.currentLat}/${myBus.currentLng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
          >
            🗺️ Verify on OpenStreetMap
          </a>
        )}
      </div>

      {/* Route Emergency SOS Card */}
      <div className="glass-panel p-5 rounded-2xl border border-red-500/20 bg-red-500/5 flex flex-col gap-3 text-center">
        <div className="flex flex-col items-center gap-2">
          <ShieldAlert className="h-9 w-9 text-red-500 animate-pulse" />
          <h4 className="font-bold text-white text-sm">Emergency Broadcast SOS</h4>
          <p className="text-[10px] text-slate-400">
            Broadcasts an instant alert notification with chime to all students registered to your transit route.
          </p>
        </div>

        <button
          type="button"
          onClick={onSOSAlert}
          className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer"
        >
          ⚠️ TRIGGER EMERGENCY SOS
        </button>
      </div>
    </>
  );
}
