"use client";

import React from "react";
import BusMap from "@/components/map/bus-map";
import { Reveal, Stagger, StaggerItem } from "./motion";

interface LandingTelemetryProps {
  liveBuses: any[];
  routes: any[];
}

export default function LandingTelemetry({ liveBuses, routes }: LandingTelemetryProps) {
  return (
    <section id="telemetry" className="landing-surface-alt py-24 border-b landing-border relative transition-colors duration-300">
      <div className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">
        {/* Map details */}
        <Reveal
          direction="left"
          className="lg:col-span-2 flex flex-col gap-6 text-center lg:text-left"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/25 w-fit mx-auto lg:mx-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-400 font-mono">
              Telemetry feed: Active
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold dash-heading leading-tight">
            Predict Commute Sequences <br />
            <span className="text-[#D4AF37] gold-glow">Past, Present & Future.</span>
          </h2>

          <p className="text-xs md:text-sm dash-muted leading-relaxed">
            Our interactive tracking canvas details the exact progress of transit fleets. View past stops arrived, the active live location node, and ETAs for next predicted stops.
          </p>

          {/* Past/Current/Next/Future Detailed Indicators */}
          <div className="flex flex-col gap-3 glass-panel p-5 rounded-2xl border landing-border">
            <span className="text-[10px] uppercase tracking-widest font-black text-[#D4AF37] font-mono block">
              Live Sequence Telemetry (Bus 12)
            </span>

            <Stagger className="flex flex-col gap-3.5 mt-2" stagger={0.09} amount={0.4}>
              <StaggerItem className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-[10px] font-bold">
                  ✓
                </div>
                <div className="text-left text-xs">
                  <span className="dash-muted block font-mono text-[9px] uppercase">Past Station</span>
                  <span className="dash-heading font-semibold">
                    Nathullabad Bus Terminal <span className="dash-muted font-mono font-medium">(Arrived 07:35 AM)</span>
                  </span>
                </div>
              </StaggerItem>

              <StaggerItem className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-[#D4AF37] text-[10px] font-bold animate-pulse">
                  ⚡
                </div>
                <div className="text-left text-xs">
                  <span className="text-amber-500 block font-mono text-[9px] uppercase font-black">
                    Active Station (Live location)
                  </span>
                  <span className="dash-heading font-bold">
                    Choumatha Circle Crossing <span className="text-[#D4AF37] font-mono font-black animate-pulse">(ACTIVE)</span>
                  </span>
                </div>
              </StaggerItem>

              <StaggerItem className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 text-[10px] font-bold">
                  ⏱
                </div>
                <div className="text-left text-xs">
                  <span className="text-sky-400 block font-mono text-[9px] uppercase font-bold">Next Station (Prediction)</span>
                  <span className="dash-heading font-semibold">
                    Rupatali Junction Terminal <span className="text-sky-400 font-mono font-bold">(ETA: In 4 mins)</span>
                  </span>
                </div>
              </StaggerItem>

              <StaggerItem className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-black/5 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-500 text-[10px] font-bold">
                  ⌛
                </div>
                <div className="text-left text-xs">
                  <span className="dash-muted block font-mono text-[9px] uppercase">Future Destination</span>
                  <span className="dash-heading font-medium">
                    University Main Gate <span className="dash-muted font-mono">(Scheduled 08:05 AM)</span>
                  </span>
                </div>
              </StaggerItem>
            </Stagger>
          </div>
        </Reveal>

        {/* Live Vector Map */}
        <Reveal direction="right" delay={0.15} className="lg:col-span-3 w-full">
          <BusMap buses={liveBuses} routes={routes} />
        </Reveal>
      </div>
    </section>
  );
}
