"use client";

import React, { useState, useMemo } from "react";
import {
  parseGoogleMapsLocation,
  ParsedGoogleMapsLocation,
} from "@/lib/google-maps-parser";
import {
  MapPin,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import GoogleMapsPreviewCard from "./google-maps-preview-card";

interface GoogleMapsLocationPreviewProps {
  busNumber: string;
  currentLat: number;
  currentLng: number;
  onApplyLocation: (lat: number, lng: number, placeName?: string) => Promise<void>;
  isApplying?: boolean;
}

const PRESET_LOCATIONS = [
  { name: "Nathullabad Terminal", url: "https://www.google.com/maps?q=22.7161,90.3496" },
  { name: "C&B Road", url: "https://www.google.com/maps?q=22.7052,90.3414" },
  { name: "Choumatha Circle", url: "https://www.google.com/maps?q=22.6958,90.3382" },
  { name: "Rupatali Junction", url: "https://www.google.com/maps?q=22.6784,90.3481" },
  { name: "Sadar Road", url: "https://www.google.com/maps?q=22.7035,90.3685" },
  { name: "BU Main Gate", url: "https://www.google.com/maps?q=22.8025,90.3522" },
];

export default function GoogleMapsLocationPreview({
  busNumber,
  onApplyLocation,
  isApplying = false,
}: GoogleMapsLocationPreviewProps) {
  const [urlInput, setUrlInput] = useState("");
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const parsed: ParsedGoogleMapsLocation = useMemo(() => {
    return parseGoogleMapsLocation(urlInput);
  }, [urlInput]);

  const handleApply = async () => {
    if (!parsed.isValid) return;
    await onApplyLocation(parsed.lat, parsed.lng, parsed.placeName);
    setSuccessToast(`Live GPS for ${busNumber} updated to ${parsed.formattedCoords}!`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  const staticMapTileUrl = parsed.isValid
    ? `https://tile.openstreetmap.org/16/${Math.floor(
        ((parsed.lng + 180) / 360) * Math.pow(2, 16)
      )}/${Math.floor(
        ((1 -
          Math.log(
            Math.tan((parsed.lat * Math.PI) / 180) +
              1 / Math.cos((parsed.lat * Math.PI) / 180)
          ) /
            Math.PI) /
          2) *
          Math.pow(2, 16)
      )}.png`
    : null;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-white/10 flex flex-col gap-4 relative overflow-hidden transition-all duration-300">
      <div className="absolute top-0 right-0 w-28 h-28 bg-[#D4AF37]/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[#D4AF37]">
            <MapPin className="h-4.5 w-4.5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              <span>Google Maps Location Preview</span>
              <span className="text-[9px] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                Static Preview
              </span>
            </h4>
            <p className="text-[10px] text-slate-400">
              Enter any Google Maps URL or coordinates to preview and set your bus position
            </p>
          </div>
        </div>
      </div>

      {/* Input Field with Clear & Submit */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Paste Google Maps URL or Coordinates
        </label>
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="e.g. https://maps.google.com/?q=22.7052,90.3414 or 22.7052, 90.3414"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3.5 py-2.5 pr-20 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]/60 font-mono transition-all"
          />
          <div className="absolute right-2 flex items-center gap-1">
            {urlInput && (
              <button
                type="button"
                onClick={() => setUrlInput("")}
                className="p-1 rounded-lg text-slate-500 hover:text-white"
                title="Clear input"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Location Chips */}
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          <span className="text-[9px] text-slate-500 font-mono">Quick Pick:</span>
          {PRESET_LOCATIONS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setUrlInput(preset.url)}
              className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-[#D4AF37] transition-all font-sans"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Static Location Preview Card */}
      {parsed.isValid ? (
        <GoogleMapsPreviewCard
          parsed={parsed}
          busNumber={busNumber}
          staticMapTileUrl={staticMapTileUrl}
          isApplying={isApplying}
          onApply={handleApply}
        />
      ) : urlInput ? (
        <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="font-bold">Unable to extract location</span>
            <p className="text-[11px] text-slate-400">
              {parsed.error || "Please provide a URL containing latitude and longitude or pick a preset."}
            </p>
          </div>
        </div>
      ) : null}

      {/* Success Toast */}
      {successToast && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}
    </div>
  );
}
