"use client";

import React, { useState } from "react";
import { ParsedGoogleMapsLocation } from "@/lib/google-maps-parser";
import {
  CheckCircle2,
  Navigation2,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  MapPin,
} from "lucide-react";

interface GoogleMapsPreviewCardProps {
  parsed: ParsedGoogleMapsLocation;
  busNumber: string;
  staticMapTileUrl: string | null;
  isApplying: boolean;
  onApply: () => Promise<void>;
}

export default function GoogleMapsPreviewCard({
  parsed,
  busNumber,
  staticMapTileUrl,
  isApplying,
  onApply,
}: GoogleMapsPreviewCardProps) {
  const [copied, setCopied] = useState(false);

  const copyCoords = () => {
    if (!parsed.isValid) return;
    navigator.clipboard.writeText(`${parsed.lat}, ${parsed.lng}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-col gap-3 relative transition-all animate-float">
      {/* Top Status */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>Valid Location Detected</span>
          {parsed.placeName && (
            <span className="text-white font-medium">({parsed.placeName})</span>
          )}
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
          {parsed.distanceFromCampusKm} km from Campus
        </span>
      </div>

      {/* Visual Coordinates Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-lg border border-white/5 font-mono">
        <div>
          <span className="text-[10px] text-slate-400 block font-sans">Latitude</span>
          <span className="font-bold text-amber-400">{parsed.lat.toFixed(5)}° N</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-sans">Longitude</span>
          <span className="font-bold text-amber-400">{parsed.lng.toFixed(5)}° E</span>
        </div>
      </div>

      {/* Interactive Preview Canvas */}
      <div className="relative w-full h-28 rounded-lg overflow-hidden border border-white/10 bg-slate-900 flex items-center justify-center">
        {staticMapTileUrl ? (
          <img
            src={staticMapTileUrl}
            alt="Static Location Map Tile"
            className="w-full h-full object-cover filter brightness-90 contrast-105"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        ) : null}

        {/* Glowing Pin Center Marker */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-8 h-8 rounded-full bg-[#D4AF37]/30 animate-ping" />
            <div className="relative bg-[#003087] p-2 rounded-full border-2 border-[#D4AF37] shadow-[0_0_15px_#D4AF37] text-white">
              <MapPin className="h-4 w-4 text-[#D4AF37]" />
            </div>
          </div>
        </div>

        {/* Static Overlay Badge */}
        <div className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-slate-950/80 backdrop-blur-sm border border-white/10 text-[9px] text-slate-300 font-mono">
          📍 Static OpenStreetMap Preview
        </div>
      </div>

      {/* Action Row */}
      <div className="flex items-center gap-2 pt-1 flex-wrap">
        <button
          type="button"
          onClick={onApply}
          disabled={isApplying}
          className="flex-1 bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/40 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all duration-300 shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isApplying ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
          ) : (
            <Navigation2 className="h-4 w-4 text-[#D4AF37] rotate-45" />
          )}
          <span>Publish Location to {busNumber}</span>
        </button>

        <a
          href={parsed.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
          title="Open location in Google Maps"
        >
          <ExternalLink className="h-4 w-4" />
        </a>

        <button
          type="button"
          onClick={copyCoords}
          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
          title="Copy Coordinates"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
