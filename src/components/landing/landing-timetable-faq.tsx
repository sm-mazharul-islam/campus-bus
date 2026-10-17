"use client";

import React, { useState } from "react";
import {
  Compass,
  MessageSquare,
  Activity,
  Navigation,
  ChevronDown,
} from "lucide-react";

export default function LandingTimetableFaq() {
  const [activeAccordion, setActiveAccordion] = useState<number | null>(null);

  return (
    <>
      {/* SECTION 7 — CORE CAPABILITIES SHOWCASE */}
      <section className="py-24 border-b border-white/5 relative bg-slate-950/40">
        <div className="max-w-7xl w-full mx-auto px-6 flex flex-col gap-12">
          <div className="text-center lg:text-left flex flex-col lg:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">State-of-the-art MVP</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">Full-Stack Core Competencies</h2>
            </div>
            <p className="text-xs md:text-sm text-slate-400 max-w-md leading-relaxed">
              Every detail is crafted with premium visual aesthetics, gold glows, responsive CSS keyframes, and local data integrity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <Compass className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-white text-sm">Google Maps Live</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Dynamically generates live satellite hyperlinks to match simulated telemetry sequences instantly.
              </p>
            </div>

            <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-white text-sm">Intelligent AI Chat</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Localized schedule inspector parsing queries to answer coordinates, stops, and fleet status questions.
              </p>
            </div>

            <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <Activity className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-white text-sm">Interactive Analytics</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Aggregates active telemetry scan trends using Recharts line and bar graphs on the Admin panel.
              </p>
            </div>

            <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <Navigation className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-white text-sm">Stop Planner Builder</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Click-based map stops designer mapping longitude bounds directly to schema tables seamlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — ROUTE SCHEDULES ACCORDION */}
      <section className="py-24 bg-slate-950/20 relative">
        <div className="max-w-3xl w-full mx-auto px-6 flex flex-col gap-10">
          <div className="text-center">
            <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">Transit FAQ & Hours</span>
            <h2 className="text-3xl font-extrabold text-white">Route Schedules Accordion</h2>
            <p className="text-xs text-slate-400 mt-2">Timings, assigned drivers, and stops for primary pathways</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="glass-panel rounded-xl border border-white/5 overflow-hidden transition-all duration-300">
              <button
                onClick={() => setActiveAccordion(activeAccordion === 0 ? null : 0)}
                className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-bold text-white text-sm">Nathullabad to Campus (Route A) details</span>
                <ChevronDown className={`h-4.5 w-4.5 text-[#D4AF37] transition-transform duration-300 ${activeAccordion === 0 ? "rotate-180" : ""}`} />
              </button>
              {activeAccordion === 0 && (
                <div className="px-5 pb-5 text-xs text-slate-400 border-t border-white/5 pt-4 flex flex-col gap-2 leading-relaxed">
                  <p>🚍 <strong>Assigned Yellow Bus:</strong> Bus 12 (Driver: Kalam)</p>
                  <p>⏱️ <strong>Schedules:</strong> 07:30 AM, 08:30 AM, 01:30 PM, 05:15 PM</p>
                  <p>📍 <strong>Stops:</strong> Nathullabad Terminus ➔ C&B Road Crossing ➔ Choumatha Circle ➔ Rupatali Junction ➔ BU Main Gate</p>
                </div>
              )}
            </div>

            <div className="glass-panel rounded-xl border border-white/5 overflow-hidden transition-all duration-300">
              <button
                onClick={() => setActiveAccordion(activeAccordion === 1 ? null : 1)}
                className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-bold text-white text-sm">Rupatali to Campus (Route B) details</span>
                <ChevronDown className={`h-4.5 w-4.5 text-[#D4AF37] transition-transform duration-300 ${activeAccordion === 1 ? "rotate-180" : ""}`} />
              </button>
              {activeAccordion === 1 && (
                <div className="px-5 pb-5 text-xs text-slate-400 border-t border-white/5 pt-4 flex flex-col gap-2 leading-relaxed">
                  <p>🚍 <strong>Assigned Yellow Bus:</strong> Bus 07 (Driver: Mofizur)</p>
                  <p>⏱️ <strong>Schedules:</strong> 07:45 AM, 08:45 AM, 02:00 PM, 05:30 PM</p>
                  <p>📍 <strong>Stops:</strong> Rupatali Terminal ➔ Sagardi Bridge ➔ BU Main Gate</p>
                </div>
              )}
            </div>

            <div className="glass-panel rounded-xl border border-white/5 overflow-hidden transition-all duration-300">
              <button
                onClick={() => setActiveAccordion(activeAccordion === 2 ? null : 2)}
                className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-bold text-white text-sm">How to verify coordinate details?</span>
                <ChevronDown className={`h-4.5 w-4.5 text-[#D4AF37] transition-transform duration-300 ${activeAccordion === 2 ? "rotate-180" : ""}`} />
              </button>
              {activeAccordion === 2 && (
                <div className="px-5 pb-5 text-xs text-slate-400 border-t border-white/5 pt-4 leading-relaxed font-mono text-[11px]">
                  All active coordinates can be clicked and opened directly on real-world Google Maps satellite overlays for testing!
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
