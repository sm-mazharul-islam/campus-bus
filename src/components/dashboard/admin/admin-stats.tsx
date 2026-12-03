"use client";

import React from "react";
import { Compass, Bus, CheckCircle, AlertTriangle } from "lucide-react";

interface AdminStatsProps {
  totalBuses: number;
  activeBusesCount: number;
  maintenanceCount: number;
  totalStopsCount: number;
}

export default function AdminStats({
  totalBuses,
  activeBusesCount,
  maintenanceCount,
  totalStopsCount,
}: AdminStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
      <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
        <div className="p-3 bg-[#003087] border border-[#D4AF37]/30 rounded-xl">
          <Bus className="h-6 w-6 text-[#D4AF37]" />
        </div>
        <div>
          <span className="dash-muted text-xs block mb-0.5">Total Transit Fleet</span>
          <span className="text-2xl font-extrabold dash-heading">{totalBuses} Buses</span>
        </div>
      </div>

      <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
          <CheckCircle className="h-6 w-6 text-emerald-400" />
        </div>
        <div>
          <span className="dash-muted text-xs block mb-0.5">Active Fleet</span>
          <span className="text-2xl font-extrabold dash-heading">{activeBusesCount} Operating</span>
        </div>
      </div>

      <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <AlertTriangle className="h-6 w-6 text-amber-400" />
        </div>
        <div>
          <span className="dash-muted text-xs block mb-0.5">Maintenance Fleet</span>
          <span className="text-2xl font-extrabold dash-heading">{maintenanceCount} Buses</span>
        </div>
      </div>

      <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
        <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-xl text-sky-400">
          <Compass className="h-6 w-6" />
        </div>
        <div>
          <span className="dash-muted text-xs block mb-0.5">Total Active Stop Nodes</span>
          <span className="text-2xl font-extrabold dash-heading">{totalStopsCount} Stops</span>
        </div>
      </div>
    </div>
  );
}
