"use client";

import React from "react";
import Link from "next/link";
import { Compass, ArrowRight } from "lucide-react";
import ThemeToggle from "@/components/theme/theme-toggle";

interface LandingHeroProps {
  user?: any;
}

export default function LandingHero({ user }: LandingHeroProps) {
  return (
    <section className="relative min-h-[95vh] flex flex-col justify-center items-center overflow-hidden border-b border-[#D4AF37]/15 py-12">
      {/* Moving Grid Background */}
      <div className="absolute inset-0 moving-grid pointer-events-none opacity-30" />

      {/* Radar sweeping graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[750px] border border-[#D4AF37]/5 rounded-full pointer-events-none flex items-center justify-center">
        <div className="w-[550px] h-[550px] border border-[#D4AF37]/10 rounded-full flex items-center justify-center">
          <div className="w-[350px] h-[350px] border border-[#D4AF37]/15 rounded-full relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#D4AF37]/10 to-transparent rounded-full animate-radar-sweep origin-center" />
          </div>
        </div>
      </div>

      {/* Navy/Gold custom blur overlays */}
      <div className="absolute top-[15%] left-[5%] w-[350px] h-[350px] bg-[#003087]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[15%] right-[5%] w-[350px] h-[350px] bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Navigation header bar */}
      <div className="max-w-7xl w-full mx-auto px-6 absolute top-0 left-0 right-0 py-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="bg-[#003087] p-2.5 rounded-2xl border border-[#D4AF37]/45 shadow-[0_0_12px_rgba(212,175,55,0.25)] animate-pulse-glow">
            <Compass className="h-6 w-6 text-[#D4AF37] animate-spin-slow" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white flex items-center gap-2">
              CampusBus
            </span>
            <span className="text-[10px] text-slate-400 block tracking-widest uppercase font-mono">
              Bangladesh University
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {user ? (
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 rounded-xl text-xs font-bold text-white transition-all duration-300 shadow-md animate-float flex items-center gap-1.5"
            >
              <span>Console ({user.role === "DRIVER" ? "Driver" : user.role === "ADMIN" ? "Admin" : "Student"})</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 rounded-xl text-xs font-bold text-white transition-all duration-300 shadow-md animate-float"
              >
                Register Pass
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Hero message layout */}
      <div className="max-w-4xl w-full mx-auto px-6 text-center z-10 flex flex-col items-center gap-6 mt-20">
        <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-[#D4AF37]/10 rounded-full border border-[#D4AF37]/30 animate-float">
          <svg className="w-4 h-4 text-[#D4AF37] fill-current" viewBox="0 0 24 24">
            <path d="M19 8c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm-3-2c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1zm-6 2c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zM23 15c0 1.7-1.3 3-3 3h-1c-.6 0-1-.4-1-1s.4-1 1-1h1c.6 0 1-1.3 1-1v-2c0-.6-.4-1-1-1h-2c-.6 0-1 .4-1 1v2c0 .6.4 1 1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H17c-.6 0-1-.4-1-1v-2.5c0-1.4-1.1-2.5-2.5-2.5h-5C8.1 11 7 12.1 7 13.5V16c0 .6-.4 1-1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H5c-1.7 0-3-1.3-3-3v-7c0-1.7 1.3-3 3-3h15c1.7 0 3 1.3 3 3v7zM5 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm14 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
          </svg>
          <span className="text-[10px] uppercase tracking-widest font-black text-[#D4AF37] font-mono">
            Bangladesh University Transit Section
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-tight">
          Seamless Campus Commutes <br />
          <span className="text-[#D4AF37] gold-glow relative inline-block">
            For BU Yellow Buses
            <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent rounded-full shadow-lg animate-pulse" />
          </span>
        </h1>

        <p className="text-sm md:text-base text-slate-400 max-w-2xl leading-relaxed">
          Locate Bangladesh University iconic yellow buses instantly on custom vector maps. Predict arrival sequences and verify live satellite coordinates directly on Google Maps.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
          <Link
            href="/login"
            className="px-8 py-4 bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/50 rounded-xl text-xs font-bold text-white transition-all duration-300 shadow-xl flex items-center justify-center gap-2 hover:scale-105"
          >
            <span>Access Dev Console</span>
            <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
          </Link>
          <Link
            href="#telemetry"
            className="px-8 py-4 bg-slate-900/60 hover:bg-slate-900 border border-white/10 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all duration-300 hover:scale-105"
          >
            Live Telemetry Stream
          </Link>
        </div>
      </div>
    </section>
  );
}
