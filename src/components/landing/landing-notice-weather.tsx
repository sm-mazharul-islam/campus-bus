"use client";

import React from "react";
import { CloudSun, ShieldAlert, BookOpen } from "lucide-react";
import { Reveal } from "./motion";

export default function LandingNoticeWeather() {
  return (
    <>
      {/* SECTION 9 — WEATHER BANNER */}
      <section id="notices" className="landing-surface py-24 relative border-b landing-border transition-colors duration-300">
        <div className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <Reveal direction="left" className="glass-panel-gold p-6 rounded-2xl border border-[#D4AF37]/35 flex flex-col gap-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#D4AF37]/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[#D4AF37]">
                <CloudSun className="h-6 w-6 animate-pulse" />
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37] font-mono">
                  OpenWeather Integration safety banner
                </span>
                <h4 className="font-bold dash-heading text-base">Clear Commuter Pathways today</h4>
                <p className="text-xs dash-muted leading-relaxed mt-1">
                  University Transport section notes clear pathways under sunny Barishal conditions. No storm blocks are likely to delay morning trips today. Commute safely!
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={0.12} className="flex flex-col gap-5 text-center lg:text-left">
            <div>
              <span className="text-xs uppercase tracking-widest text-red-500 font-bold block mb-1">
                Safety Measures
              </span>
              <h2 className="text-3xl font-extrabold dash-heading">Broadcasting Emergency Warns</h2>
              <p className="text-xs dash-muted mt-2 leading-relaxed">
                Our emergency SOS button lets drivers warn administrators immediately. If a bus experiences heavy delay or weather problems, warning banners will flash in student notification panels.
              </p>
            </div>

            <div className="glass-panel p-4 rounded-xl border border-red-500/20 bg-red-500/5 flex items-center gap-3 w-fit mx-auto lg:mx-0">
              <ShieldAlert className="h-5 w-5 text-red-500 animate-pulse shrink-0" />
              <span className="text-left text-[11px] dash-muted">
                SOS triggers broadcast global warnings in one-click.
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 10 — REGISTRAR NOTICE BULLETIN */}
      <section className="landing-surface-alt py-24 relative transition-colors duration-300">
        <div className="max-w-3xl w-full mx-auto px-6 text-center flex flex-col gap-8">
          <Reveal className="flex flex-col items-center gap-2">
            <BookOpen className="h-8 w-8 text-[#D4AF37] animate-float" />
            <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block">
              Academic Bulletin
            </span>
            <h2 className="text-3xl font-extrabold dash-heading">Transport Section Notice Board</h2>
          </Reveal>

          <Reveal direction="scale" delay={0.1} className="glass-panel p-6 rounded-2xl border landing-border text-left flex flex-col gap-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#003087]/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex justify-between items-center text-xs text-[#D4AF37] font-mono border-b landing-border pb-2">
              <span>NOTICE #BU-T-2026-90</span>
              <span>DATE: MAY 23, 2026</span>
            </div>
            <h4 className="font-bold dash-heading text-sm">Special Weekend Timetables for Final Exams</h4>
            <p className="text-xs dash-muted leading-relaxed">
              Please note that extra yellow bus trips have been added to Nathullabad Route A starting next Friday to accommodate semester final exams. Buses will leave the Nathullabad Terminus at <strong>08:00 AM</strong> and <strong>02:00 PM</strong> respectively. Stand by your stop nodes on time!
            </p>
            <span className="text-[10px] dash-muted font-mono mt-2 block">
              Issued by: Transport Section Office, Bangladesh University (https://bu.edu.bd/)
            </span>
          </Reveal>
        </div>
      </section>
    </>
  );
}
