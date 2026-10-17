"use client";

import React from "react";
import { AlertCircle, MapPin, X } from "lucide-react";
import { Stop } from "./map-types";

interface MapLocationBannersProps {
  locationError: string | null;
  setLocationError: (err: string | null) => void;
  nearestStop: { stop: Stop; distanceKm: number } | null;
  onUseNearestAsPickup: (stop: Stop) => void;
}

export default function MapLocationBanners({
  locationError,
  setLocationError,
  nearestStop,
  onUseNearestAsPickup,
}: MapLocationBannersProps) {
  return (
    <>
      {locationError && (
        <div className="bg-rose-500/15 border-b border-rose-500/30 px-4 py-2 text-xs text-rose-300 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{locationError}</span>
          </div>
          <button
            onClick={() => setLocationError(null)}
            className="text-rose-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {nearestStop && (
        <div className="bg-sky-500/15 border-b border-sky-500/30 px-4 py-2 text-xs text-sky-200 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-sky-400 shrink-0" />
            <span>
              Nearest Stop: <strong>{nearestStop.stop.name}</strong> ({nearestStop.distanceKm} km away)
            </span>
          </div>
          <button
            onClick={() => onUseNearestAsPickup(nearestStop.stop)}
            className="px-2 py-0.5 rounded bg-sky-500/25 hover:bg-sky-500/40 text-[10px] font-bold text-white border border-sky-400/40 transition-all cursor-pointer"
          >
            Use as Pickup
          </button>
        </div>
      )}
    </>
  );
}
