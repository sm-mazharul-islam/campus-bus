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
    <div className="flex flex-col gap-4 xl:h-full xl:min-h-0">
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col gap-3 shrink-0">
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

      <div className="flex flex-col gap-3 pr-1 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
        {filteredBuses.map((bus) => {
          const isSelected = selectedBusNumber === bus.busNumber;
          const isFavorite = favorites.includes(bus.busNumber);
          const route = routes.find((r) => r.busId === bus.busNumber);
          const isSharing = bus.isTracking !== false && bus.status === "ACTIVE";
          const googleMapsUrl = `https://www.google.com/maps?q=${bus.currentLat},${bus.currentLng}`;

          let borderAccent = "border-white/5 hover:border-[#D4AF37]/25";
          if (isSelected) {
            borderAccent = "border-[#D4AF37]/60 shadow-[0_0_15px_rgba(212,175,55,0.12)] bg-slate-900/90";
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
                        ? "bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/30"
                        : "bg-slate-500/10 text-slate-400 border-slate-500/25"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSharing ? "bg-[#D4AF37] animate-ping" : "bg-slate-500"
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
                  className="p-1 text-slate-500 hover:text-[#D4AF37] transition-colors"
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
                <span className="text-[#D4AF37] font-bold">
                  📍 {bus.currentLat.toFixed(5)}, {bus.currentLng.toFixed(5)}
                </span>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#D4AF37] hover:text-[#f4d068] font-sans font-bold hover:underline"
                >
                  Google Maps ↗
                </a>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-white/5 pt-2 mt-0.5">
                <span className="flex items-center gap-1 text-slate-400">
                  <User className="h-3 w-3" />
                  {bus.driverName || "Designated Driver"}
                </span>
                <span className="flex items-center gap-1 font-mono text-[#D4AF37]">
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
