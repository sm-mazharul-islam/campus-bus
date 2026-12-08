"use client";

import React, { useState } from "react";
import {
  Compass,
  MessageSquare,
  Activity,
  Navigation,
  ChevronDown,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "./motion";

export default function LandingTimetableFaq() {
  const [activeAccordion, setActiveAccordion] = useState<number | null>(null);

  return (
    <>
      {/* SECTION 7 — CORE CAPABILITIES SHOWCASE */}
      <section className="landing-surface py-24 border-b landing-border relative transition-colors duration-300">
        <div className="max-w-7xl w-full mx-auto px-6 flex flex-col gap-12">
          <div className="text-center lg:text-left flex flex-col lg:flex-row items-center justify-between gap-6">
            <Reveal direction="left">
              <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">State-of-the-art MVP</span>
              <h2 className="text-3xl md:text-4xl font-extrabold dash-heading">Full-Stack Core Competencies</h2>
            </Reveal>
            <Reveal direction="right" delay={0.1}>
              <p className="text-xs md:text-sm dash-muted max-w-md leading-relaxed">
                Every detail is crafted with premium visual aesthetics, gold glows, responsive CSS keyframes, and local data integrity.
              </p>
            </Reveal>
          </div>

          <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" stagger={0.12}>
            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <Compass className="h-5 w-5" />
              </div>
              <h4 className="font-bold dash-heading text-sm">Google Maps Live</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                Dynamically generates live satellite hyperlinks to match simulated telemetry sequences instantly.
              </p>
            </StaggerItem>

            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h4 className="font-bold dash-heading text-sm">Intelligent AI Chat</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                Localized schedule inspector parsing queries to answer coordinates, stops, and fleet status questions.
              </p>
            </StaggerItem>

            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <Activity className="h-5 w-5" />
              </div>
              <h4 className="font-bold dash-heading text-sm">Interactive Analytics</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                Aggregates active telemetry scan trends using Recharts line and bar graphs on the Admin panel.
              </p>
            </StaggerItem>

            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border flex flex-col gap-3 group hover:border-[#D4AF37]/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="p-3 bg-[#003087] border border-[#D4AF37]/20 rounded-xl w-fit text-[#D4AF37] group-hover:scale-105 transition-transform">
                <Navigation className="h-5 w-5" />
              </div>
              <h4 className="font-bold dash-heading text-sm">Stop Planner Builder</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                Click-based map stops designer mapping longitude bounds directly to schema tables seamlessly.
              </p>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      {/* SECTION 8 — ROUTE SCHEDULES ACCORDION */}
      <section id="schedule" className="landing-surface-alt py-24 relative transition-colors duration-300">
        <div className="max-w-3xl w-full mx-auto px-6 flex flex-col gap-10">
          <Reveal>
            <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">Transit FAQ & Hours</span>
            <h2 className="text-3xl font-extrabold dash-heading">Route Schedules Accordion</h2>
            <p className="text-xs dash-muted mt-2">Timings, assigned drivers, and stops for primary pathways</p>
          </Reveal>

          <Stagger className="flex flex-col gap-4" stagger={0.1}>
            <StaggerItem className="glass-panel rounded-xl border landing-border overflow-hidden transition-all duration-300">
              <button
                onClick={() => setActiveAccordion(activeAccordion === 0 ? null : 0)}
                className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-bold dash-heading text-sm">Nathullabad to Campus (Route A) details</span>
                <ChevronDown className={`h-4.5 w-4.5 text-[#D4AF37] transition-transform duration-300 ${activeAccordion === 0 ? "rotate-180" : ""}`} />
              </button>
              {activeAccordion === 0 && (
                <div className="px-5 pb-5 text-xs dash-muted border-t landing-border pt-4 flex flex-col gap-2 leading-relaxed">
                  <p>🚍 <strong>Assigned Yellow Bus:</strong> Bus 12 (Driver: Kalam)</p>
                  <p>⏱️ <strong>Schedules:</strong> 07:30 AM, 08:30 AM, 01:30 PM, 05:15 PM</p>
                  <p>📍 <strong>Stops:</strong> Nathullabad Terminus ➔ C&B Road Crossing ➔ Choumatha Circle ➔ Rupatali Junction ➔ BU Main Gate</p>
                </div>
              )}
            </StaggerItem>

            <StaggerItem className="glass-panel rounded-xl border landing-border overflow-hidden transition-all duration-300">
              <button
                onClick={() => setActiveAccordion(activeAccordion === 1 ? null : 1)}
                className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-bold dash-heading text-sm">Rupatali to Campus (Route B) details</span>
                <ChevronDown className={`h-4.5 w-4.5 text-[#D4AF37] transition-transform duration-300 ${activeAccordion === 1 ? "rotate-180" : ""}`} />
              </button>
              {activeAccordion === 1 && (
                <div className="px-5 pb-5 text-xs dash-muted border-t landing-border pt-4 flex flex-col gap-2 leading-relaxed">
                  <p>🚍 <strong>Assigned Yellow Bus:</strong> Bus 07 (Driver: Mofizur)</p>
                  <p>⏱️ <strong>Schedules:</strong> 07:45 AM, 08:45 AM, 02:00 PM, 05:30 PM</p>
                  <p>📍 <strong>Stops:</strong> Rupatali Terminal ➔ Sagardi Bridge ➔ BU Main Gate</p>
                </div>
              )}
            </StaggerItem>

            <StaggerItem className="glass-panel rounded-xl border landing-border overflow-hidden transition-all duration-300">
              <button
                onClick={() => setActiveAccordion(activeAccordion === 2 ? null : 2)}
                className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-bold dash-heading text-sm">How to verify coordinate details?</span>
                <ChevronDown className={`h-4.5 w-4.5 text-[#D4AF37] transition-transform duration-300 ${activeAccordion === 2 ? "rotate-180" : ""}`} />
              </button>
              {activeAccordion === 2 && (
                <div className="px-5 pb-5 text-xs dash-muted border-t landing-border pt-4 leading-relaxed font-mono text-[11px]">
                  All active coordinates can be clicked and opened directly on real-world Google Maps satellite overlays for testing!
                </div>
              )}
            </StaggerItem>
          </Stagger>
        </div>
      </section>
    </>
  );
}
