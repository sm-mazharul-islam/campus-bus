"use client";

import React from "react";
import { Search, Star, MapPin, User, Clock } from "lucide-react";

interface StudentFleetListProps {
  buses: any[];
  routes: any[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedBusNumber: string | null;
  setSelectedBusNumber: (num: string | null) => void;
  favorites: string[];
  toggleFavorite: (num: string) => void;
}

export default function StudentFleetList({
  buses,
  routes,
  searchQuery,
  setSearchQuery,
  selectedBusNumber,
  setSelectedBusNumber,
  favorites,
  toggleFavorite,
}: StudentFleetListProps) {
  const filteredBuses = buses.filter(
    (b) =>
      b.busNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.driverName && b.driverName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="md:col-span-1 flex flex-col gap-4">
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col gap-3">
        <h3 className="font-bold text-white flex items-center gap-2">
          <Search className="h-4 w-4 text-[#D4AF37]" />
          <span>Transit Fleet</span>
        </h3>
        <div className="relative">
          <input
            type="text"
            placeholder="Search bus or driver..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 pl-9 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]/50"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[350px] pr-1 flex flex-col gap-3">
        {filteredBuses.map((bus) => {
          const isSelected = selectedBusNumber === bus.busNumber;
          const isFavorite = favorites.includes(bus.busNumber);
          const route = routes.find((r) => r.busId === bus.busNumber);
          const isSharing = bus.isTracking !== false && bus.status === "ACTIVE";
          const googleMapsUrl = `https://www.google.com/maps?q=${bus.currentLat},${bus.currentLng}`;

          let borderAccent = "border-white/5 hover:border-white/15";
          if (isSelected) {
            borderAccent = "border-[#D4AF37]/60 shadow-[0_0_15px_rgba(212,175,55,0.12)] bg-slate-900/90";
          } else if (bus.busNumber.includes("07")) {
            borderAccent = "border-sky-500/20 hover:border-sky-500/40";
          } else if (bus.busNumber.includes("99")) {
            borderAccent = "border-emerald-500/20 hover:border-emerald-500/40";
          }

          return (
            <div
              key={bus.id || bus.busNumber}
              onClick={() => setSelectedBusNumber(isSelected ? null : bus.busNumber)}
              className={`glass-panel p-4 rounded-xl border cursor-pointer transition-all duration-300 flex flex-col gap-2.5 ${borderAccent}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-white">{bus.busNumber}</span>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-1 border ${
                      isSharing
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSharing ? "bg-emerald-400 animate-ping" : "bg-amber-400"
                      }`}
                    />
                    <span>{isSharing ? "LIVE GPS" : "STOPPED"}</span>
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(bus.busNumber);
                  }}
                  className="p-1 text-slate-500 hover:text-amber-400 transition-colors"
                >
                  <Star className={`h-4.5 w-4.5 ${isFavorite ? "fill-[#D4AF37] text-[#D4AF37]" : ""}`} />
                </button>
              </div>

              {route && (
                <div className="flex items-start gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{route.name}</span>
                </div>
              )}

              {/* Live Coordinates & Google Maps Link */}
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/60 border border-white/5 text-[10px] font-mono">
                <span className="text-amber-400 font-bold">
                  📍 {bus.currentLat.toFixed(5)}, {bus.currentLng.toFixed(5)}
                </span>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-sky-400 hover:text-sky-300 font-sans font-bold hover:underline"
                >
                  Google Maps ↗
                </a>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-white/5 pt-2 mt-0.5">
                <span className="flex items-center gap-1 text-slate-400">
                  <User className="h-3 w-3" />
                  {bus.driverName || "Designated Driver"}
                </span>
                <span className="flex items-center gap-1 font-mono text-emerald-400">
                  <Clock className="h-3 w-3" />
                  {bus.speedKmH ? `${bus.speedKmH} km/h` : "Auto-synced"}
                </span>
              </div>
            </div>
          );
        })}
        {filteredBuses.length === 0 && (
          <div className="text-center py-8 text-xs text-slate-500 bg-slate-950/40 rounded-xl border border-white/5">
            No matching buses found
          </div>
        )}
      </div>
    </div>
  );
}
