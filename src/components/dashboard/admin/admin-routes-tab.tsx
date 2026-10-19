"use client";

import React from "react";
import { MapPin, Trash2, Route as RouteIcon, Clock } from "lucide-react";
import BusMap from "@/components/map/bus-map";

interface AdminRoutesTabProps {
  buses: any[];
  routes: any[];
  newRouteName: string;
  setNewRouteName: (v: string) => void;
  newRouteSchedules: string;
  setNewRouteSchedules: (v: string) => void;
  assignedBusNumber: string;
  setAssignedBusNumber: (v: string) => void;
  newRouteStops: Array<{ name: string; lat: number; lng: number; order: number }>;
  onAddStop: (stop: { name: string; lat: number; lng: number }) => void;
  onCreateRoute: (e: React.FormEvent) => void;
  onDeleteRoute?: (routeId: string, routeName: string) => void;
  onAssignBusToRoute?: (routeId: string, busId: string | null) => void;
}

export default function AdminRoutesTab({
  buses,
  routes,
  newRouteName,
  setNewRouteName,
  newRouteSchedules,
  setNewRouteSchedules,
  assignedBusNumber,
  setAssignedBusNumber,
  newRouteStops,
  onAddStop,
  onCreateRoute,
  onDeleteRoute,
  onAssignBusToRoute,
}: AdminRoutesTabProps) {
  const parseStopsCount = (stops: any) => {
    try {
      const parsed = typeof stops === "string" ? JSON.parse(stops) : stops;
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  };

  const parseSchedules = (schedules: any) => {
    try {
      const parsed = typeof schedules === "string" ? JSON.parse(schedules) : schedules;
      return Array.isArray(parsed) ? parsed.join(", ") : "N/A";
    } catch {
      return "N/A";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Stops Builder / Click Map */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="p-3 bg-slate-900 border border-white/5 rounded-xl text-xs text-slate-300 flex items-center gap-2">
          <MapPin className="h-4.5 w-4.5 text-[#D4AF37]" />
          <span>
            <strong>Interactive Stop Planner:</strong> Tap anywhere on the live canvas map below to automatically generate scheduled stops!
          </span>
        </div>
        <BusMap
          buses={buses}
          routes={routes}
          interactive={true}
          onAddStop={onAddStop}
          newStops={newRouteStops}
        />

        {/* List of Existing Routes in Database */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <RouteIcon className="h-4 w-4 text-[#D4AF37]" />
              Active Database Routes ({routes.length})
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {routes.map((r) => (
              <div
                key={r.id}
                className="p-3 bg-slate-900/60 border border-white/5 rounded-xl flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-white">{r.name}</span>
                  {onDeleteRoute && (
                    <button
                      type="button"
                      onClick={() => onDeleteRoute(r.id, r.name)}
                      className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="Delete route from database"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 flex flex-col gap-1">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Clock className="h-3 w-3 text-sky-400" />
                    {parseSchedules(r.schedules)}
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 pt-1 border-t border-white/5">
                    <span>Stops: {parseStopsCount(r.stops)}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-400">Bus:</span>
                      <select
                        value={r.busId || ""}
                        onChange={(e) => onAssignBusToRoute && onAssignBusToRoute(r.id, e.target.value || null)}
                        className="bg-slate-950 border border-white/10 rounded px-1.5 py-0.5 text-[9px] text-[#D4AF37] font-bold focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                        title="Assign bus to route in PostgreSQL database"
                      >
                        <option value="">Unassigned</option>
                        {buses.map((b: any) => (
                          <option key={b.id || b.busNumber} value={b.busNumber}>
                            {b.busNumber}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save Route Form */}
      <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <h3 className="font-bold text-white text-base">Route stop builder</h3>

        <form onSubmit={onCreateRoute} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Route Description *</label>
            <input
              type="text"
              placeholder="e.g. Choumatha to Campus"
              value={newRouteName}
              onChange={(e) => setNewRouteName(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-[#D4AF37]"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Schedules (comma separated) *</label>
            <input
              type="text"
              value={newRouteSchedules}
              onChange={(e) => setNewRouteSchedules(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Link to Bus</label>
            <select
              value={assignedBusNumber}
              onChange={(e) => setAssignedBusNumber(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="">Choose an available bus...</option>
              {buses
                .filter((b) => b.status === "ACTIVE")
                .map((b) => (
                  <option key={b.id} value={b.busNumber}>
                    {b.busNumber}
                  </option>
                ))}
            </select>
          </div>

          {/* Added Stops list */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Stops added: {newRouteStops.length}</span>
            <div className="max-h-[140px] overflow-y-auto bg-slate-950/40 border border-white/5 rounded-xl p-2.5 flex flex-col gap-1.5 text-[11px]">
              {newRouteStops.map((stop, idx) => (
                <div key={idx} className="flex justify-between items-center text-slate-300">
                  <span>{stop.name}</span>
                  <span className="font-mono text-[9px] text-[#D4AF37]">
                    Lat: {stop.lat}, Lng: {stop.lng}
                  </span>
                </div>
              ))}
              {newRouteStops.length === 0 && (
                <span className="text-slate-600 italic">No stops added. Tap map coordinate to add.</span>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 py-2.5 rounded-xl text-xs font-bold text-white transition-all duration-300 cursor-pointer shadow-md"
          >
            Save Route to PostgreSQL Database
          </button>
        </form>
      </div>
    </div>
  );
}
