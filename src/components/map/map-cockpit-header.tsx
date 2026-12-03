"use client";

import React from "react";
import { Compass, Search, X, Crosshair, RotateCcw, Loader2 } from "lucide-react";
import { Stop, TILE_LAYERS } from "./map-types";

interface MapCockpitHeaderProps {
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  isSearchFocused: boolean;
  setIsSearchFocused: (v: boolean) => void;
  searchResults: Stop[];
  onFocusStop: (stop: Stop) => void;
  isLocating: boolean;
  onGetCurrentLocation: () => void;
  onResetMapView: () => void;
  activeTileKey: keyof typeof TILE_LAYERS;
  setActiveTileKey: (key: keyof typeof TILE_LAYERS) => void;
}

export default function MapCockpitHeader({
  searchQuery,
  setSearchQuery,
  isSearchFocused,
  setIsSearchFocused,
  searchResults,
  onFocusStop,
  isLocating,
  onGetCurrentLocation,
  onResetMapView,
  activeTileKey,
  setActiveTileKey,
}: MapCockpitHeaderProps) {
  return (
    <div className="map-cockpit-header p-3 bg-slate-950/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 z-30 transition-colors duration-300 shrink-0">
      <div className="flex items-center gap-2.5">
        <div className="bg-[#003087] p-2 rounded-xl border border-[#D4AF37]/45 shadow-[0_0_12px_rgba(212,175,55,0.25)]">
          <Compass className="h-5 w-5 text-[#D4AF37] animate-spin-slow" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white text-sm">Campus Transit Map</span>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              100% Free • OpenStreetMap
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Zero paid APIs • Native GPS & Predefined Polylines
          </p>
        </div>
      </div>

      {/* Local Search & Action Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <div className="flex items-center bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1.5 focus-within:border-[#D4AF37] transition-all">
            <Search className="h-3.5 w-3.5 text-slate-400 mr-1.5" />
            <input
              type="text"
              placeholder="Search bus stops..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-32 sm:w-44"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Autocomplete Search Dropdown */}
          {isSearchFocused && searchResults.length > 0 && (
            <div className="absolute right-0 top-full mt-1.5 w-64 bg-slate-950/95 border border-[#D4AF37]/40 rounded-xl shadow-2xl p-1.5 z-50 backdrop-blur-xl flex flex-col gap-1">
              <div className="text-[10px] text-slate-400 font-semibold px-2 py-1 uppercase tracking-wider">
                Matching Bus Stops ({searchResults.length})
              </div>
              {searchResults.map((stop, i) => (
                <button
                  key={`${stop.name}-${i}`}
                  onClick={() => onFocusStop(stop)}
                  className="flex flex-col text-left px-2.5 py-1.5 rounded-lg hover:bg-[#003087]/50 text-xs text-white transition-colors cursor-pointer"
                >
                  <span className="font-bold text-[#D4AF37]">{stop.name}</span>
                  <span className="text-[10px] text-slate-400">{stop.routeName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Current Location Button */}
        <button
          onClick={onGetCurrentLocation}
          disabled={isLocating}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs text-sky-400 font-bold transition-all disabled:opacity-50 cursor-pointer"
          title="Locate my position using browser Geolocation API"
        >
          {isLocating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crosshair className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">My Location</span>
        </button>

        {/* Reset View Button */}
        <button
          onClick={onResetMapView}
          className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-[#D4AF37] transition-all cursor-pointer"
          title="Reset map view to fit campus routes"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {/* Tile Selector */}
        <select
          value={activeTileKey}
          onChange={(e) => setActiveTileKey(e.target.value as any)}
          className="bg-slate-900 border border-white/15 text-[11px] font-bold text-slate-200 rounded-xl px-2 py-1.5 focus:outline-none focus:border-[#D4AF37]"
          title="Select base map style"
        >
          <option value="osm">OpenStreetMap</option>
          <option value="dark">Dark Matter</option>
          <option value="voyager">Voyager Light</option>
        </select>
      </div>
    </div>
  );
}
