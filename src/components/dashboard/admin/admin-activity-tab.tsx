"use client";

import React, { useState, useMemo } from "react";
import {
  Navigation,
  Clock,
  Gauge,
  UserCheck,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Radio,
  MapPin,
  Bus as BusIcon,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import type { DriverActivityData } from "@/actions/driver-activity";

interface AdminActivityTabProps {
  driverActivities: DriverActivityData[];
  buses: any[];
  routes: any[];
}

export default function AdminActivityTab({
  driverActivities = [],
  buses = [],
  routes = [],
}: AdminActivityTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [routeFilter, setRouteFilter] = useState<string>("ALL");

  // Summary Metrics calculations
  const totalKilometers = useMemo(() => {
    return driverActivities
      .reduce((sum, act) => sum + (Number(act.kilometers) || 0), 0)
      .toFixed(1);
  }, [driverActivities]);

  const totalHours = useMemo(() => {
    return driverActivities
      .reduce((sum, act) => sum + (Number(act.hoursDriven) || 0), 0)
      .toFixed(1);
  }, [driverActivities]);

  const activeDriversCount = useMemo(() => {
    return driverActivities.filter((act) => act.status === "ACTIVE").length;
  }, [driverActivities]);

  // Featured University to Kodomtoli metrics
  const kodomtoliActivities = useMemo(() => {
    return driverActivities.filter(
      (act) =>
        act.destination.toLowerCase().includes("kodomtoli") ||
        act.origin.toLowerCase().includes("kodomtoli") ||
        act.routeName.toLowerCase().includes("kodomtoli")
    );
  }, [driverActivities]);

  const kodomtoliKm = useMemo(() => {
    return kodomtoliActivities
      .reduce((sum, act) => sum + (Number(act.kilometers) || 0), 0)
      .toFixed(1);
  }, [kodomtoliActivities]);

  const kodomtoliHours = useMemo(() => {
    return kodomtoliActivities
      .reduce((sum, act) => sum + (Number(act.hoursDriven) || 0), 0)
      .toFixed(1);
  }, [kodomtoliActivities]);

  // Unique regular destinations for the filter
  const uniqueDestinations = useMemo(() => {
    const set = new Set<string>();
    driverActivities.forEach((act) => {
      if (act.destination) set.add(act.destination);
    });
    return Array.from(set);
  }, [driverActivities]);

  // Filtered Activities
  const filteredActivities = useMemo(() => {
    return driverActivities.filter((act) => {
      const matchesSearch =
        act.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        act.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        act.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        act.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        act.routeName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || act.status === statusFilter;

      const matchesRoute =
        routeFilter === "ALL" ||
        act.destination === routeFilter ||
        act.routeName === routeFilter;

      return matchesSearch && matchesStatus && matchesRoute;
    });
  }, [driverActivities, searchTerm, statusFilter, routeFilter]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Live Stream Indicator */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Navigation className="h-5 w-5 text-[#D4AF37]" />
            Driver Trips & Regular Destination Analytics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time driver operational telemetry: regular transit destinations, accumulated driving hours, and distance from PostgreSQL.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[#003087]/20 border border-[#003087]/40 px-3 py-1.5 rounded-full text-xs text-blue-200">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-semibold">Neon DB PostgreSQL Synced</span>
        </div>
      </div>

      {/* Featured Spotlight: University Campus to Kodomtoli Terminal */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#003087]/30 via-slate-900 to-[#D4AF37]/15 border border-[#D4AF37]/30 p-5 shadow-xl">
        <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none">
          <BusIcon className="w-40 h-40 text-[#D4AF37]" />
        </div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Regular Destination Spotlight
            </div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>University Campus</span>
              <span className="text-[#D4AF37]">➔</span>
              <span>Kodomtoli Terminal</span>
            </h3>
            <p className="text-xs text-slate-300 max-w-xl">
              High-frequency arterial shuttle route connecting the main campus gate with the central Kodomtoli transit hub. Continuous live GPS tracking feeds directly into driver activity records.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-950/70 border border-white/5 rounded-xl p-3 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Distance Driven</p>
              <p className="text-xl font-extrabold text-[#D4AF37] mt-0.5">{kodomtoliKm} <span className="text-xs font-normal text-slate-400">km</span></p>
            </div>
            <div className="bg-slate-950/70 border border-white/5 rounded-xl p-3 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Hours Driven</p>
              <p className="text-xl font-extrabold text-blue-400 mt-0.5">{kodomtoliHours} <span className="text-xs font-normal text-slate-400">hrs</span></p>
            </div>
            <div className="bg-slate-950/70 border border-white/5 rounded-xl p-3 text-center col-span-2 sm:col-span-1">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Trips Logged</p>
              <p className="text-xl font-extrabold text-emerald-400 mt-0.5">{kodomtoliActivities.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Summary Fleet Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Kilometers */}
        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-[#D4AF37]">
            <Gauge className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Kilometers</p>
            <p className="text-2xl font-bold text-white tracking-tight">{totalKilometers} <span className="text-sm font-normal text-slate-400">km</span></p>
          </div>
        </div>

        {/* Total Hours */}
        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Fleet Hours Driven</p>
            <p className="text-2xl font-bold text-white tracking-tight">{totalHours} <span className="text-sm font-normal text-slate-400">hrs</span></p>
          </div>
        </div>

        {/* Active Drivers */}
        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Active Drivers</p>
            <p className="text-2xl font-bold text-emerald-400 tracking-tight">{activeDriversCount} <span className="text-sm font-normal text-slate-400">on duty</span></p>
          </div>
        </div>

        {/* Regular Destinations Monitored */}
        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Regular Destinations</p>
            <p className="text-2xl font-bold text-white tracking-tight">{uniqueDestinations.length} <span className="text-sm font-normal text-slate-400">routes</span></p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search driver, bus, or destination..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Destination:</span>
          </div>
          <select
            value={routeFilter}
            onChange={(e) => setRouteFilter(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]/60"
          >
            <option value="ALL">All Destinations</option>
            {uniqueDestinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 ml-2">
            <span>Status:</span>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]/60"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active Duty</option>
            <option value="COMPLETED">Completed</option>
            <option value="STANDBY">Standby</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white text-base">
            Database Trip Activity Log ({filteredActivities.length})
          </h3>
          <span className="text-xs text-slate-400">
            Showing records persisted in <code className="text-[#D4AF37] font-mono">DriverActivity</code>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-slate-400 font-semibold">
                <th className="pb-3 pr-3">Driver Profile</th>
                <th className="pb-3 pr-3">Bus & Transit Line</th>
                <th className="pb-3 pr-3">Regular Destination</th>
                <th className="pb-3 pr-3">Kilometers</th>
                <th className="pb-3 pr-3">Hours Driven</th>
                <th className="pb-3 pr-3">Avg Speed</th>
                <th className="pb-3 pr-3">Live Status</th>
                <th className="pb-3 pr-3 text-right">Last Telemetry</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No driver activities match your filter.
                  </td>
                </tr>
              ) : (
                filteredActivities.map((act) => {
                  const hours = Number(act.hoursDriven) || 0;
                  const km = Number(act.kilometers) || 0;
                  const avgSpeed = hours > 0 ? (km / hours).toFixed(1) : "0.0";

                  return (
                    <tr
                      key={act.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      {/* Driver */}
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-xs">
                            {act.driverName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-white leading-tight">{act.driverName}</p>
                            <p className="text-[10px] text-slate-500 font-mono">ID: {act.driverId.slice(0, 8)}</p>
                          </div>
                        </div>
                      </td>

                      {/* Bus & Route */}
                      <td className="py-3.5 pr-3">
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-md bg-[#003087]/30 border border-[#003087]/60 text-white font-mono text-[11px] font-bold">
                            {act.busNumber}
                          </span>
                          <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[150px]">
                            {act.routeName}
                          </p>
                        </div>
                      </td>

                      {/* Regular Destination */}
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-300 font-medium">{act.origin}</span>
                          <span className="text-[#D4AF37] font-bold">➔</span>
                          <span className="text-emerald-400 font-semibold">{act.destination}</span>
                        </div>
                      </td>

                      {/* Kilometers */}
                      <td className="py-3.5 pr-3">
                        <div className="space-y-1">
                          <span className="font-bold text-[#D4AF37] text-sm">{km} km</span>
                          <div className="w-20 bg-slate-800 h-1 rounded-full overflow-hidden">
                            <div
                              className="bg-[#D4AF37] h-full rounded-full"
                              style={{ width: `${Math.min(100, (km / 50) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Hours Driven */}
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-1.5 text-blue-300 font-mono font-semibold">
                          <Clock className="w-3.5 h-3.5 text-blue-400" />
                          <span>{hours} hrs</span>
                        </div>
                      </td>

                      {/* Avg Speed */}
                      <td className="py-3.5 pr-3">
                        <span className="text-slate-300 font-mono font-medium">
                          {avgSpeed} km/h
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 pr-3">
                        {act.status === "ACTIVE" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            ACTIVE DUTY
                          </span>
                        ) : act.status === "COMPLETED" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            COMPLETED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            STANDBY
                          </span>
                        )}
                      </td>

                      {/* Last Telemetry */}
                      <td className="py-3.5 pr-3 text-right">
                        <span className="text-slate-400 font-mono text-[11px]">
                          {act.lastActiveAt
                            ? new Date(act.lastActiveAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                              })
                            : "Just now"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
