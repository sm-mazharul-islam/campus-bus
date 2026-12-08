"use client";

import React from "react";
import Link from "next/link";
import { Users, Bus, ShieldCheck, ArrowRight } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "./motion";

export default function LandingPersonas() {
  return (
    <section id="roles" className="landing-surface-alt py-24 border-b landing-border relative transition-colors duration-300">
      <div className="max-w-7xl w-full mx-auto px-6 text-center flex flex-col gap-12">
        <Reveal>
          <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">
            Developer Playground
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold dash-heading">Choose Your Console Role</h2>
          <p className="text-xs md:text-sm dash-muted max-w-xl mx-auto mt-2">
            Select one of our preset quick-access profiles below to instantly test different dashboards in one click!
          </p>
        </Reveal>

        <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-8" stagger={0.14}>
          {/* Student Flip-Card */}
          <StaggerItem className="glass-panel p-6 rounded-2xl border landing-border hover:border-blue-500/30 transition-all duration-500 flex flex-col justify-between text-center gap-6 group hover:-translate-y-1.5 hover:shadow-xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400 transition-all duration-300 group-hover:scale-110 shadow-lg">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-extrabold dash-heading text-base">Student Portal</h3>
                <p className="text-xs dash-muted mt-0.5">Sadia Islam • 11th CSE</p>
              </div>
              <p className="text-xs dash-muted leading-relaxed mt-2">
                View scheduled bus timelines, verify live coordinates, ask AI Schedule assistants questions, and customize notifications.
              </p>
            </div>

            <Link
              href="/login?email=student@campusbus.com"
              className="w-full bg-[#003087] hover:bg-[#00205c] border border-blue-500/35 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all duration-300"
            >
              <span>Login Student Panel</span>
              <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
            </Link>
          </StaggerItem>

          {/* Driver Flip-Card */}
          <StaggerItem className="glass-panel p-6 rounded-2xl border landing-border hover:border-amber-500/30 transition-all duration-500 flex flex-col justify-between text-center gap-6 group hover:-translate-y-1.5 hover:shadow-xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 transition-all duration-300 group-hover:scale-110 shadow-lg">
                <Bus className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-extrabold dash-heading text-base">Driver Console</h3>
                <p className="text-xs dash-muted mt-0.5">Abul Kalam • Bus 12</p>
              </div>
              <p className="text-xs dash-muted leading-relaxed mt-2">
                Control the interactive virtual steering wheel, start live drive simulations updating coordinates, and trigger SOS alerts.
              </p>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <Link
                href="/login?email=driver1@campusbus.com"
                className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all duration-300"
              >
                <span>Driver Kalam (Bus 12)</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
              </Link>
              <Link
                href="/login?email=driver2@campusbus.com"
                className="w-full bg-[#003087]/80 hover:bg-[#003087] border border-sky-400/35 py-2 rounded-xl text-xs font-bold text-sky-200 flex items-center justify-center gap-1.5 transition-all duration-300"
              >
                <span>Driver Mofizur (Bus 07)</span>
                <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
              </Link>
              <Link
                href="/login?email=driver3@campusbus.com"
                className="w-full bg-slate-900/80 hover:bg-slate-900 border border-emerald-400/35 py-2 rounded-xl text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5 transition-all duration-300 shadow-md"
              >
                <span>Driver Solaiman (Bus 99)</span>
                <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />
              </Link>
            </div>
          </StaggerItem>

          {/* Admin Flip-Card */}
          <StaggerItem className="glass-panel p-6 rounded-2xl border landing-border hover:border-purple-500/30 transition-all duration-500 flex flex-col justify-between text-center gap-6 group hover:-translate-y-1.5 hover:shadow-xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center text-purple-400 transition-all duration-300 group-hover:scale-110 shadow-lg">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-extrabold dash-heading text-base">Admin Dashboard</h3>
                <p className="text-xs dash-muted mt-0.5">Prof. Mahmudul Hasan</p>
              </div>
              <p className="text-xs dash-muted leading-relaxed mt-2">
                Manage active bus inventories, build route stop maps interactively, view analytical ridership Recharts, and broadcast FCM alerts.
              </p>
            </div>

            <Link
              href="/login?email=admin@campusbus.com"
              className="w-full bg-[#003087] hover:bg-[#00205c] border border-purple-500/35 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all duration-300"
            >
              <span>Login Admin Panel</span>
              <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
            </Link>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}
