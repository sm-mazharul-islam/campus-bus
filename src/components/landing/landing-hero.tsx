"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Stagger, StaggerItem } from "./motion";

export default function LandingHero() {
  return (
    <section className="landing-surface relative min-h-[95vh] flex flex-col justify-center items-center overflow-hidden border-b landing-border py-12">
      {/* Moving Grid Background */}
      <div className="absolute inset-0 moving-grid pointer-events-none opacity-30 dark:opacity-30" />

      {/* Radar sweeping graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[750px] border border-[#D4AF37]/5 rounded-full pointer-events-none flex items-center justify-center">
        <div className="w-[550px] h-[550px] border border-[#D4AF37]/10 rounded-full flex items-center justify-center">
          <div className="w-[350px] h-[350px] border border-[#D4AF37]/15 rounded-full relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#D4AF37]/10 to-transparent rounded-full animate-radar-sweep origin-center" />
          </div>
        </div>
      </div>

      {/* Navy/Gold custom blur overlays */}
      <div className="absolute top-[15%] left-[5%] w-[350px] h-[350px] bg-[#003087]/15 dark:bg-[#003087]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[15%] right-[5%] w-[350px] h-[350px] bg-[#D4AF37]/10 dark:bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Hero message layout */}
      <Stagger
        className="max-w-4xl w-full mx-auto px-6 text-center z-10 flex flex-col items-center gap-6 mt-20"
        stagger={0.12}
        delay={0.15}
        amount={0.15}
      >
        <StaggerItem className="inline-flex items-center gap-2.5 px-4 py-2 bg-[#D4AF37]/10 rounded-full border border-[#D4AF37]/30 animate-float">
          <svg
            className="w-4 h-4 text-[#D4AF37] fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M19 8c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm-3-2c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1zm-6 2c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zM23 15c0 1.7-1.3 3-3 3h-1c-.6 0-1-.4-1-1s.4-1 1-1h1c.6 0 1-1.3 1-1v-2c0-.6-.4-1-1-1h-2c-.6 0-1 .4-1 1v2c0 .6.4 1 1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H17c-.6 0-1-.4-1-1v-2.5c0-1.4-1.1-2.5-2.5-2.5h-5C8.1 11 7 12.1 7 13.5V16c0 .6-.4 1-1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H5c-1.7 0-3-1.3-3-3v-7c0-1.7 1.3-3 3-3h15c1.7 0 3 1.3 3 3v7zM5 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm14 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
          </svg>
          <span className="text-[10px] uppercase tracking-widest font-black text-[#D4AF37] font-mono">
            Bangladesh University Transit Section
          </span>
        </StaggerItem>

        <StaggerItem>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight dash-heading leading-tight">
            Seamless Campus Commutes <br />
            <span className="text-[#D4AF37] gold-glow relative inline-block">
              For BU Buses
              <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent rounded-full shadow-lg animate-pulse" />
            </span>
          </h1>
        </StaggerItem>

        <StaggerItem>
          <p className="text-sm md:text-base dash-muted max-w-2xl leading-relaxed">
            Locate Bangladesh University iconic yellow buses instantly on custom
            vector maps. Predict arrival sequences and verify live satellite
            coordinates directly on Google Maps.
          </p>
        </StaggerItem>

        <StaggerItem className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
          <Link
            href="/login"
            className="px-8 py-4 bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/50 rounded-xl text-xs font-bold text-white transition-all duration-300 shadow-xl flex items-center justify-center gap-2 hover:scale-105"
          >
            <span>Access Dev Console</span>
            <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
          </Link>
          <Link
            href="#telemetry"
            className="px-8 py-4 glass-panel border landing-border rounded-xl text-xs font-bold dash-muted hover:text-[var(--heading)] transition-all duration-300 hover:scale-105"
          >
            Live Telemetry Stream
          </Link>
        </StaggerItem>
      </Stagger>
    </section>
  );
}
