"use client";

import React from "react";
import { Smartphone, AlertTriangle } from "lucide-react";

interface DriverDeviceGpsPanelProps {
  busNumber: string;
  driverName: string;
  currentLat: number;
  currentLng: number;
  deviceGpsAccuracy: number | null;
  deviceGpsError: string | null;
}

export default function DriverDeviceGpsPanel({
  busNumber,
  driverName,
  currentLat,
  currentLng,
  deviceGpsAccuracy,
  deviceGpsError,
}: DriverDeviceGpsPanelProps) {
  return (
    <div className="glass-panel p-6 rounded-2xl border border-sky-500/30 bg-sky-500/5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Smartphone className="h-5 w-5 text-sky-400" />
          <div>
            <h3 className="font-bold text-white text-sm">Hardware Device GPS Stream</h3>
            <p className="text-[10px] text-slate-400">
              Uses navigator.geolocation.watchPosition from your physical smartphone or tablet
            </p>
          </div>
        </div>
        {deviceGpsAccuracy && (
          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
            GPS Accuracy: ±{deviceGpsAccuracy}m
          </span>
        )}
      </div>

      {deviceGpsError && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{deviceGpsError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-950/60 p-3.5 rounded-xl border border-white/5 font-mono">
        <div>
          <span className="text-[10px] text-slate-400 block font-sans">Active Fleet</span>
          <span className="font-bold text-white">{busNumber}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-sans">Driver</span>
          <span className="font-bold text-white">{driverName}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-sans">Current Lat</span>
          <span className="font-bold text-amber-400">{currentLat.toFixed(5)}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-sans">Current Lng</span>
          <span className="font-bold text-amber-400">{currentLng.toFixed(5)}</span>
        </div>
      </div>
    </div>
  );
}
