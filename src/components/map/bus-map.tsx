"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Navigation, Loader2 } from "lucide-react";

export interface Stop {
  name: string;
  lat: number;
  lng: number;
  order: number;
}

export interface BusMapProps {
  buses: Array<{
    id?: string;
    busNumber: string;
    currentLat: number;
    currentLng: number;
    status: string;
    driverName?: string | null;
    capacity?: number;
    isTracking?: boolean;
    trackingStatus?: string;
    speedKmH?: number;
    lastLocationUpdate?: string;
    phone?: string | null;
    licensePlate?: string | null;
  }>;
  selectedBusNumber?: string | null;
  routes: Array<{
    id?: string;
    name: string;
    stops: string; // JSON string
    schedules?: string;
    busId: string | null;
  }>;
  interactive?: boolean;
  onAddStop?: (stop: Omit<Stop, "order">) => void;
  currentStopIndex?: number;
  newStops?: Array<{ name: string; lat: number; lng: number; order?: number }>;
  onApplyBus?: (busNumber: string) => Promise<{ success?: boolean; error?: string }>;
  currentAssignedBus?: string | null;
  fill?: boolean;
}

// Next.js dynamic import with ssr: false to safely load Leaflet client-side
const DynamicLeafletMap = dynamic(() => import("./leaflet-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="relative w-full h-[460px] md:h-[540px] glass-panel rounded-3xl overflow-hidden gold-border-glow border border-[#D4AF37]/35 flex flex-col items-center justify-center shadow-2xl bg-[#060912]">
      <div className="absolute inset-0 moving-grid opacity-15 pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="bg-[#003087] p-3 rounded-2xl border border-[#D4AF37]/40 shadow-[0_0_20px_rgba(212,175,55,0.3)] animate-pulse-glow">
          <Navigation className="h-6 w-6 text-[#D4AF37] fill-current rotate-45 animate-spin-slow" />
        </div>
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <Loader2 className="h-4 w-4 text-[#D4AF37] animate-spin" />
          <span>Initializing Real-Time Leaflet.js Transit Engine...</span>
        </div>
        <p className="text-[11px] text-slate-400 font-mono">
          Connecting GPS Telemetry & Geographic Polylines
        </p>
      </div>
    </div>
  ),
});

export default function BusMap(props: BusMapProps) {
  return <DynamicLeafletMap {...props} />;
}
