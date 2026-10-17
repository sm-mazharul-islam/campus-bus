"use client";

import React from "react";
import { Sparkles, ArrowLeftRight, X, CheckCircle2, Bus, Loader2 } from "lucide-react";
import { Stop } from "./map-types";

interface MapTripPlannerProps {
  isPlannerOpen: boolean;
  setIsPlannerOpen: (v: boolean) => void;
  pickupStop: Stop | null;
  setPickupStop: (s: Stop | null) => void;
  destinationStop: Stop | null;
  setDestinationStop: (s: Stop | null) => void;
  allStops: Stop[];
  matchedTrip: any | null;
  currentAssignedBus?: string | null;
  isApplyingBus: boolean;
  applyMessage: { type: "success" | "error"; text: string } | null;
  setApplyMessage: (msg: { type: "success" | "error"; text: string } | null) => void;
  onApplyBus: (busNumber: string) => void;
  onResetMapView: () => void;
}

export default function MapTripPlanner({
  isPlannerOpen,
  setIsPlannerOpen,
  pickupStop,
  setPickupStop,
  destinationStop,
  setDestinationStop,
  allStops,
  matchedTrip,
  currentAssignedBus,
  isApplyingBus,
  applyMessage,
  setApplyMessage,
  onApplyBus,
  onResetMapView,
}: MapTripPlannerProps) {
  return (
    <div className="absolute top-3 left-3 z-[400] max-w-sm w-[calc(100%-24px)]">
      <div className="glass-panel p-3.5 rounded-2xl border border-[#D4AF37]/35 shadow-2xl backdrop-blur-xl flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-white flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            Campus Route & Pass Finder
          </span>
          <button
            onClick={() => setIsPlannerOpen(!isPlannerOpen)}
            className="text-[10px] text-slate-400 hover:text-white underline font-semibold cursor-pointer"
          >
            {isPlannerOpen ? "Hide" : "Show"}
          </button>
        </div>

        {isPlannerOpen && (
          <div className="flex flex-col gap-2">
            {/* Pickup Selection */}
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-[10px] font-black shrink-0">
                A
              </div>
              <select
                value={pickupStop?.name || ""}
                onChange={(e) => {
                  const found = allStops.find((s) => s.name === e.target.value);
                  setPickupStop(found || null);
                }}
                className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">Select pickup point...</option>
                {allStops.map((s, idx) => (
                  <option key={`pickup-${s.name}-${idx}`} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Destination Selection */}
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center text-[10px] font-black shrink-0">
                B
              </div>
              <select
                value={destinationStop?.name || ""}
                onChange={(e) => {
                  const found = allStops.find((s) => s.name === e.target.value);
                  setDestinationStop(found || null);
                }}
                className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500"
              >
                <option value="">Select destination point...</option>
                {allStops.map((s, idx) => (
                  <option key={`dest-${s.name}-${idx}`} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap & Clear Actions */}
            {(pickupStop || destinationStop) && (
              <div className="flex items-center justify-between text-[11px] pt-1">
                <button
                  onClick={() => {
                    const temp = pickupStop;
                    setPickupStop(destinationStop);
                    setDestinationStop(temp);
                  }}
                  className="text-[#D4AF37] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  Swap A & B
                </button>
                <button
                  onClick={() => {
                    setPickupStop(null);
                    setDestinationStop(null);
                    setApplyMessage(null);
                    onResetMapView();
                  }}
                  className="text-slate-400 hover:text-white flex items-center gap-0.5 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  Clear selection
                </button>
              </div>
            )}

            {/* Matched Route Result */}
            {matchedTrip ? (
              <div className="mt-1 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>{matchedTrip.route.name}</span>
                  <span className="text-emerald-400 font-mono">
                    {matchedTrip.distanceKm} km • ~{matchedTrip.etaMins} mins
                  </span>
                </div>
                <div className="text-[10px] text-slate-300 flex items-center gap-2">
                  <span>Stops: <b>{matchedTrip.stops.length} stations</b></span>
                  <span>Assigned: <b>{matchedTrip.busNumber || "Any"}</b></span>
                </div>

                {matchedTrip.busNumber && (
                  <div className="mt-1 pt-1 border-t border-emerald-500/20 flex flex-col gap-1">
                    {currentAssignedBus === matchedTrip.busNumber ? (
                      <div className="text-[10px] text-emerald-300 font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        This is your assigned bus pass!
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isApplyingBus}
                        onClick={() => onApplyBus(matchedTrip.busNumber!)}
                        className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/50 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 shadow cursor-pointer"
                      >
                        {isApplyingBus ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Bus className="h-3.5 w-3.5 text-[#D4AF37]" />}
                        <span>Apply for {matchedTrip.busNumber} Pass</span>
                      </button>
                    )}
                    {applyMessage && (
                      <div
                        className={`text-[10px] font-semibold mt-0.5 ${
                          applyMessage.type === "success" ? "text-emerald-300" : "text-rose-300"
                        }`}
                      >
                        {applyMessage.text}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              pickupStop && destinationStop && (
                <div className="mt-1 p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300">
                  ⚠️ No direct single-bus route found between these two stops. Please select stops along the same transit line.
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
