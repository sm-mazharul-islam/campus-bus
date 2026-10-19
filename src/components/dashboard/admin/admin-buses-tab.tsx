"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";

interface AdminBusesTabProps {
  buses: any[];
  users?: any[];
  newBusNumber: string;
  setNewBusNumber: (v: string) => void;
  newBusCapacity: number;
  setNewBusCapacity: (v: number) => void;
  newBusStatus: string;
  setNewBusStatus: (v: string) => void;
  onCreateBus: (e: React.FormEvent) => void;
  onUpdateBusStatus: (busNumber: string, status: string) => void;
  onAssignDriver?: (busNumber: string, driverId: string | null) => void;
  onDeleteBus: (busNumber: string) => void;
}

export default function AdminBusesTab({
  buses,
  users = [],
  newBusNumber,
  setNewBusNumber,
  newBusCapacity,
  setNewBusCapacity,
  newBusStatus,
  setNewBusStatus,
  onCreateBus,
  onUpdateBusStatus,
  onAssignDriver,
  onDeleteBus,
}: AdminBusesTabProps) {
  const drivers = users.filter((u) => u.role === "DRIVER");
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Bus list table */}
      <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <h3 className="font-bold text-white text-base">Fleet Inventory Management</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-slate-400 font-semibold">
                <th className="pb-3 pr-2">Bus Code</th>
                <th className="pb-3 pr-2">Capacity</th>
                <th className="pb-3 pr-2">Assigned Driver</th>
                <th className="pb-3 pr-2">Status</th>
                <th className="pb-3 pr-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {buses.map((bus) => (
                <tr key={bus.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-3.5 pr-2 font-bold text-white flex items-center">
                    <span>{bus.busNumber}</span>
                    {bus.status === "ACTIVE" && (
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${bus.currentLat}&mlon=${bus.currentLng}#map=16/${bus.currentLat}/${bus.currentLng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-emerald-400 font-bold hover:underline ml-3 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20"
                      >
                        🗺️ Live GPS (OSM)
                      </a>
                    )}
                  </td>
                  <td className="py-3.5 pr-2 text-slate-300">{bus.capacity} seats</td>
                  <td className="py-3.5 pr-2">
                    <select
                      value={bus.driverId || ""}
                      onChange={(e) => onAssignDriver && onAssignDriver(bus.busNumber, e.target.value || null)}
                      className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-[11px] text-amber-300 font-medium focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                      title="Assign registered driver directly in PostgreSQL database"
                    >
                      <option value="">No Driver (Unassigned)</option>
                      {drivers.map((d: any) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.studentId || d.email})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 pr-2">
                    <select
                      value={bus.status}
                      onChange={(e) => onUpdateBusStatus(bus.busNumber, e.target.value)}
                      className="bg-slate-900 border border-white/10 rounded px-2 py-0.5 text-[10px] text-white focus:outline-none"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    <button
                      onClick={() => onDeleteBus(bus.busNumber)}
                      className="p-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Bus form */}
      <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <h3 className="font-bold text-white text-base">Add New Bus</h3>
        <form onSubmit={onCreateBus} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Bus Number</label>
            <input
              type="text"
              placeholder="e.g. Bus 15"
              value={newBusNumber}
              onChange={(e) => setNewBusNumber(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Max Capacity</label>
            <input
              type="number"
              value={newBusCapacity}
              onChange={(e) => setNewBusCapacity(parseInt(e.target.value))}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Initial Status</label>
            <select
              value={newBusStatus}
              onChange={(e) => setNewBusStatus(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 py-2.5 rounded-xl text-xs font-bold text-white transition-all duration-300 shadow-md flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#D4AF37]" />
            <span>Create Fleet Unit</span>
          </button>
        </form>
      </div>
    </div>
  );
}
