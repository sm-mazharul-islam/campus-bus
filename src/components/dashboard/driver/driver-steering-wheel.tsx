"use client";

import React from "react";
import { Sparkles, Navigation, ArrowRight, RotateCcw } from "lucide-react";

interface DriverSteeringWheelProps {
  steeringAngle: number;
  onSteer: (direction: "left" | "right") => void;
  myRoute: any | null;
  myBus: any | null;
  currentStopIndex: number;
  speedMultiplier: number;
  setSpeedMultiplier: (speed: number) => void;
  onAdvanceStop: () => void;
  onResetTerminus: () => void;
  currentSpeed?: number;
}

export default function DriverSteeringWheel({
  steeringAngle,
  onSteer,
  myRoute,
  myBus,
  currentStopIndex,
  speedMultiplier,
  setSpeedMultiplier,
  onAdvanceStop,
  onResetTerminus,
  currentSpeed = 25,
}: DriverSteeringWheelProps) {
  const stops = myRoute?.stops
    ? typeof myRoute.stops === "string"
      ? (() => {
          try {
            return JSON.parse(myRoute.stops);
          } catch {
            return [];
          }
        })()
      : myRoute.stops
    : [];

  const currentStopName = stops[currentStopIndex]?.name || "University Main Gate";
  const nextStopName = stops.length > 0 ? stops[(currentStopIndex + 1) % stops.length]?.name : "Terminus";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Steering Wheel Box */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        <div>
          <h3 className="font-bold text-white text-base flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-[#D4AF37]" />
            <span>Interactive Steering Wheel</span>
          </h3>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Vibrates and tilts as simulation drives along your campus route
          </p>
        </div>

        {/* Steering Wheel Graphic */}
        <div
          className="w-44 h-44 rounded-full border-8 border-slate-700 bg-slate-950 flex items-center justify-center relative shadow-2xl transition-transform duration-200"
          style={{ transform: `rotate(${steeringAngle}deg)` }}
        >
          <div className="absolute w-2 h-36 bg-slate-700" />
          <div className="absolute h-2 w-36 bg-slate-700" />
          <div className="w-14 h-14 rounded-full bg-slate-900 border-4 border-slate-700 flex items-center justify-center shadow-lg">
            <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center shadow-[0_0_8px_rgba(212,175,55,0.6)]">
              <Navigation className="h-3 w-3 text-slate-950 rotate-45" />
            </div>
          </div>
        </div>

        {/* Steer Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onSteer("left")}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-white border border-white/10 cursor-pointer"
          >
            ◀ Steer Left
          </button>
          <button
            type="button"
            onClick={() => onSteer("right")}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-white border border-white/10 cursor-pointer"
          >
            Steer Right ▶
          </button>
        </div>
      </div>

      {/* Simulator Route Position Status */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4 justify-between">
        <div>
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Navigation className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
            <span>Route Simulator Status</span>
          </h3>
          <p className="text-[10px] text-slate-400">
            Step by step automated route navigation
          </p>
        </div>

        <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex flex-col gap-2 text-xs font-mono">
          <div className="flex justify-between items-center font-sans">
            <span className="text-slate-400">Assigned Line</span>
            <span className="font-bold text-white text-right truncate max-w-[180px]">{myRoute?.name || "Campus Route"}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-sans">Active Station</span>
            <span className="text-amber-400 font-bold truncate max-w-[180px]">
              {currentStopName} {stops.length > 0 ? `(${currentStopIndex + 1}/${stops.length})` : ""}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-sans">Next Station</span>
            <span className="text-sky-400 font-medium truncate max-w-[180px]">
              {nextStopName}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-sans">Live Coordinates</span>
            <span className="text-white font-bold">
              {myBus?.currentLat?.toFixed(5) || "0.00000"},{" "}
              {myBus?.currentLng?.toFixed(5) || "0.00000"}
            </span>
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-white/5">
            <span className="text-slate-400 font-sans">Real-Time Speed</span>
            <span className="text-emerald-400 font-bold font-mono">
              {currentSpeed} km/h
            </span>
          </div>
        </div>

        {/* Speed Multiplier & Manual Step */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300 font-semibold">Drive Speed:</span>
            <span className="text-xs font-bold text-amber-400 font-mono">
              {speedMultiplier}x Speed
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="4"
            step="1"
            value={speedMultiplier}
            onChange={(e) => setSpeedMultiplier(parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
          />

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onAdvanceStop}
              className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-white/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Advance 1 Stop</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
            </button>

            <button
              type="button"
              onClick={onResetTerminus}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 border border-white/10 cursor-pointer"
              title="Reset to Terminus"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
