"use client";

import React, { useState, useMemo } from "react";
import { Route as RouteIcon, MapPin, Navigation, Bus, Clock, CheckCircle2, ArrowRight, Loader2, Sparkles } from "lucide-react";

interface StudentRoutePassFinderProps {
  routes: any[];
  buses: any[];
  assignedBus: string | null;
  onApplyBus: (busNumber: string) => Promise<{ success?: boolean; error?: string }>;
}

export default function StudentRoutePassFinder({
  routes,
  buses,
  assignedBus,
  onApplyBus,
}: StudentRoutePassFinderProps) {
  const [selectedOrigin, setSelectedOrigin] = useState<string>("");
  const [selectedDestination, setSelectedDestination] = useState<string>("");
  const [isApplying, setIsApplying] = useState(false);
  const [applyResult, setApplyResult] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Extract all unique station stops from active database routes
  const allStations = useMemo(() => {
    const set = new Set<string>();
    routes.forEach((r) => {
      try {
        const stops = typeof r.stops === "string" ? JSON.parse(r.stops) : r.stops;
        if (Array.isArray(stops)) {
          stops.forEach((s) => {
            if (s.name) set.add(s.name);
          });
        }
      } catch {}
    });
    return Array.from(set).sort();
  }, [routes]);

  // Find matching route between selected stations
  const matchedRoute = useMemo(() => {
    if (!selectedOrigin || !selectedDestination || selectedOrigin === selectedDestination) {
      // Default to first route if none selected
      return routes[0] || null;
    }

    return routes.find((r) => {
      try {
        const stops = typeof r.stops === "string" ? JSON.parse(r.stops) : r.stops;
        if (!Array.isArray(stops)) return false;
        const originIndex = stops.findIndex((s) => s.name === selectedOrigin);
        const destIndex = stops.findIndex((s) => s.name === selectedDestination);
        return originIndex !== -1 && destIndex !== -1 && originIndex < destIndex;
      } catch {
        return false;
      }
    }) || routes[0] || null;
  }, [routes, selectedOrigin, selectedDestination]);

  const routeStops = useMemo(() => {
    if (!matchedRoute) return [];
    try {
      const stops = typeof matchedRoute.stops === "string" ? JSON.parse(matchedRoute.stops) : matchedRoute.stops;
      return Array.isArray(stops) ? stops : [];
    } catch {
      return [];
    }
  }, [matchedRoute]);

  const schedules = useMemo(() => {
    if (!matchedRoute) return [];
    try {
      const s = typeof matchedRoute.schedules === "string" ? JSON.parse(matchedRoute.schedules) : matchedRoute.schedules;
      return Array.isArray(s) ? s : [];
    } catch {
      return [];
    }
  }, [matchedRoute]);

  const matchedBus = useMemo(() => {
    if (!matchedRoute || !matchedRoute.busId) return null;
    return buses.find((b) => b.busNumber === matchedRoute.busId) || null;
  }, [buses, matchedRoute]);

  const handleApply = async (busNumber: string) => {
    setIsApplying(true);
    setApplyResult(null);
    const res = await onApplyBus(busNumber);
    if (res.success) {
      setApplyResult({ type: "success", text: `Assigned pass for ${busNumber} saved in database!` });
    } else {
      setApplyResult({ type: "error", text: res.error || "Failed to assign bus pass." });
    }
    setIsApplying(false);
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#003087]/50 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
            <RouteIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <span>Campus Route & Bus Pass Finder</span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                SQL DATABASE SYNCED
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Locate transit pathways, active stations, timetables, and claim your verified bus pass.
            </p>
          </div>
        </div>

        {assignedBus && (
          <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs">
            <span className="text-slate-400">Your Pass:</span>
            <span className="text-[#D4AF37] font-bold font-mono">{assignedBus}</span>
          </div>
        )}
      </div>

      {/* Station Selector Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-sky-400" />
            <span>Boarding Station (Origin)</span>
          </label>
          <select
            value={selectedOrigin}
            onChange={(e) => {
              setSelectedOrigin(e.target.value);
              setApplyResult(null);
            }}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
          >
            <option value="">Select origin station...</option>
            {allStations.map((station) => (
              <option key={`orig-${station}`} value={station}>
                {station}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Navigation className="h-3 w-3 text-emerald-400" />
            <span>Destination Station</span>
          </label>
          <select
            value={selectedDestination}
            onChange={(e) => {
              setSelectedDestination(e.target.value);
              setApplyResult(null);
            }}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
          >
            <option value="">Select destination station...</option>
            {allStations.map((station) => (
              <option key={`dest-${station}`} value={station}>
                {station}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Destination Filter Chips */}
      <div className="flex items-center gap-2 flex-wrap text-xs">
        <span className="text-slate-500 font-medium text-[11px]">Popular Destinations:</span>
        <button
          type="button"
          onClick={() => {
            setSelectedOrigin("University Campus Gate");
            setSelectedDestination("Kodomtoli Station & Terminal");
          }}
          className="bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-semibold border border-white/5 transition-all cursor-pointer"
        >
          🎓 Campus Gate ➔ Kodomtoli
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedOrigin("Nathullabad Bus Terminal");
            setSelectedDestination("University Main Gate");
          }}
          className="bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-semibold border border-white/5 transition-all cursor-pointer"
        >
          🚍 Nathullabad ➔ Campus
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedOrigin("Rupatali Terminal");
            setSelectedDestination("University Main Gate");
          }}
          className="bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-semibold border border-white/5 transition-all cursor-pointer"
        >
          📍 Rupatali ➔ Campus
        </button>
      </div>

      {/* Matched Route & Bus Card */}
      {matchedRoute ? (
        <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/5">
            <div>
              <span className="text-[10px] text-[#D4AF37] font-mono uppercase font-bold tracking-wider">
                Assigned Transit Line
              </span>
              <h4 className="font-bold text-white text-sm sm:text-base">{matchedRoute.name}</h4>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs bg-[#003087]/50 text-sky-300 border border-sky-400/30 px-2.5 py-1 rounded-xl font-bold font-mono">
                Bus: {matchedRoute.busId || "Unassigned"}
              </span>
              {matchedBus?.status === "ACTIVE" && (
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE ON MAP
                </span>
              )}
            </div>
          </div>

          {/* Ordered Stops Sequence */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] text-slate-400 font-semibold">
              Active Stations Along Pathway ({routeStops.length} Stops):
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {routeStops.map((stop: any, idx: number) => {
                const isOrigin = stop.name === selectedOrigin;
                const isDest = stop.name === selectedDestination;
                return (
                  <React.Fragment key={`stop-${idx}`}>
                    <div
                      className={`px-3 py-1.5 rounded-xl border text-xs whitespace-nowrap flex items-center gap-1.5 transition-all ${
                        isOrigin
                          ? "bg-sky-500/20 border-sky-400 text-sky-300 font-bold shadow"
                          : isDest
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold shadow"
                          : "bg-slate-900 border-white/5 text-slate-300"
                      }`}
                    >
                      <span className="text-[10px] font-mono text-slate-500">{idx + 1}.</span>
                      <span>{stop.name}</span>
                    </div>
                    {idx < routeStops.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-slate-600 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Timetable Schedules & Pass Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-white/5">
            <div className="flex items-center gap-2 flex-wrap">
              <Clock className="h-4 w-4 text-sky-400 shrink-0" />
              <span className="text-[11px] text-slate-400 font-medium">Daily Departures:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {schedules.map((time: string, idx: number) => (
                  <span
                    key={`time-${idx}`}
                    className="bg-slate-900 border border-white/10 px-2 py-0.5 rounded text-[11px] font-mono text-slate-300 font-semibold"
                  >
                    {time}
                  </span>
                ))}
              </div>
            </div>

            {matchedRoute.busId && (
              <div>
                {assignedBus === matchedRoute.busId ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Your Verified Bus Pass</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isApplying}
                    onClick={() => handleApply(matchedRoute.busId)}
                    className="w-full sm:w-auto bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/50 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isApplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bus className="h-4 w-4 text-[#D4AF37]" />}
                    <span>Apply for {matchedRoute.busId} Pass</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {applyResult && (
            <div
              className={`p-2.5 rounded-xl text-xs font-medium ${
                applyResult.type === "success"
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                  : "bg-red-500/10 border border-red-500/30 text-red-300"
              }`}
            >
              {applyResult.text}
            </div>
          )}
        </div>
      ) : (
        <div className="py-6 text-center text-slate-500 text-xs italic">
          No matching route found for selected stations.
        </div>
      )}
    </div>
  );
}
