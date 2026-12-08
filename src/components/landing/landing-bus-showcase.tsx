"use client";

import React from "react";
import { Reveal, Stagger, StaggerItem } from "./motion";

export default function LandingBusShowcase() {
  return (
    <section
      id="fleet"
      className="landing-surface py-24 border-b landing-border relative transition-colors duration-300"
    >
      <div className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Vector representation of BU Yellow Bus */}
        <Reveal
          direction="left"
          className="glass-panel-gold p-8 rounded-3xl border border-[#D4AF37]/35 flex flex-col gap-6 relative justify-center items-center overflow-hidden min-h-[350px] shadow-[0_0_20px_rgba(212,175,55,0.05)]"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-2xl pointer-events-none" />

          {/* SVG Double-Decker Yellow Bus Drawing */}
          <div className="animate-float flex flex-col items-center">
            <svg className="w-56 h-32 text-[#D4AF37]" viewBox="0 0 100 50">
              {/* Upper Deck */}
              <rect
                x="15"
                y="5"
                width="70"
                height="15"
                rx="3"
                fill="#D4AF37"
                stroke="#1e293b"
                strokeWidth="1"
              />
              <rect x="20" y="8" width="8" height="8" rx="1" fill="#0f172a" />
              <rect x="32" y="8" width="8" height="8" rx="1" fill="#0f172a" />
              <rect x="44" y="8" width="8" height="8" rx="1" fill="#0f172a" />
              <rect x="56" y="8" width="8" height="8" rx="1" fill="#0f172a" />
              <rect x="68" y="8" width="8" height="8" rx="1" fill="#0f172a" />

              {/* Lower Deck */}
              <rect
                x="10"
                y="20"
                width="80"
                height="20"
                rx="4"
                fill="#D4AF37"
                stroke="#1e293b"
                strokeWidth="1.5"
              />
              <rect
                x="15"
                y="23"
                width="10"
                height="10"
                rx="1"
                fill="#0f172a"
              />
              <rect
                x="30"
                y="23"
                width="10"
                height="10"
                rx="1"
                fill="#0f172a"
              />
              <rect
                x="45"
                y="23"
                width="10"
                height="10"
                rx="1"
                fill="#0f172a"
              />
              <rect
                x="60"
                y="23"
                width="10"
                height="10"
                rx="1"
                fill="#0f172a"
              />
              {/* Door */}
              <rect x="75" y="20" width="10" height="20" fill="#0f172a" />

              {/* Wheels */}
              <circle
                cx="28"
                cy="40"
                r="6"
                fill="#1e293b"
                stroke="#D4AF37"
                strokeWidth="2"
              />
              <circle cx="28" cy="40" r="2.5" fill="#f8fafc" />

              <circle
                cx="72"
                cy="40"
                r="6"
                fill="#1e293b"
                stroke="#D4AF37"
                strokeWidth="2"
              />
              <circle cx="72" cy="40" r="2.5" fill="#f8fafc" />

              {/* Headlight */}
              <circle cx="9" cy="30" r="1.5" fill="#fef08a" />
            </svg>
            <span className="text-[10px] font-black tracking-widest text-[#D4AF37] uppercase font-mono mt-4">
              BU Double-Decker Yellow Fleet In-Service
            </span>
          </div>
        </Reveal>

        {/* Details */}
        <Reveal
          direction="right"
          delay={0.1}
          className="flex flex-col gap-6 text-center lg:text-left"
        >
          <div>
            <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">
              Insignia Showcase
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold dash-heading">
              The BU Bus Fleet
            </h2>
            <p className="text-xs md:text-sm dash-muted mt-2 leading-relaxed">
              The yellow double-deckers are the pride of Bangladesh University.
              Equipped with GPS coordinate trackers, they transport thousands of
              students across the city daily.
            </p>
          </div>

          <Stagger
            className="grid grid-cols-2 gap-4 text-xs font-mono"
            stagger={0.12}
          >
            <StaggerItem className="glass-panel p-4 rounded-xl border landing-border">
              <span className="dash-muted block">Fleet Capacity</span>
              <span className="font-bold dash-heading text-sm">
                60+ Students / Bus
              </span>
            </StaggerItem>
            <StaggerItem className="glass-panel p-4 rounded-xl border landing-border">
              <span className="dash-muted block">Active Status</span>
              <span className="font-bold text-emerald-500 dark:text-emerald-400 text-sm">
                Real-Time Sync
              </span>
            </StaggerItem>
          </Stagger>
        </Reveal>
      </div>
    </section>
  );
}
