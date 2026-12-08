"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "./motion";

export default function LandingDelayEstimator() {
  const reduce = useReducedMotion();
  const [estimatorRoute, setEstimatorRoute] = useState("Route A");
  const [estimatorTime, setEstimatorTime] = useState("08:00 AM");
  const [estimatedDelay, setEstimatedDelay] = useState<number | null>(null);
  const [delayReason, setDelayReason] = useState("");

  const calculateDelayRisk = (e: React.FormEvent) => {
    e.preventDefault();
    let delay = 0;
    let reason = "Smooth traffic conditions expected.";

    if (estimatorRoute === "Route A") {
      if (estimatorTime === "08:00 AM" || estimatorTime === "08:30 AM") {
        delay = 12;
        reason = "🚨 High Delay Risk: Peak office and lecture traffic near Nathullabad Terminal crossing.";
      } else if (estimatorTime === "05:00 PM" || estimatorTime === "05:15 PM") {
        delay = 15;
        reason = "🚨 High Delay Risk: Evening return rush hour near Choumatha Circle.";
      } else {
        delay = 3;
        reason = "✅ Low Delay Risk: Off-peak hours. Normal driving conditions.";
      }
    } else {
      if (estimatorTime === "08:00 AM" || estimatorTime === "08:45 AM") {
        delay = 8;
        reason = "⚠️ Moderate Delay Risk: Dense slow-moving traffic approaching Sagardi Bridge.";
      } else {
        delay = 2;
        reason = "✅ Low Delay Risk: Quick commute via Rupatali pathway.";
      }
    }
    setEstimatedDelay(delay);
    setDelayReason(reason);
  };

  return (
    <>
      {/* SECTION 5 — INTERACTIVE DELAY RISK ESTIMATOR WIDGET */}
      <section id="estimator" className="landing-surface py-24 border-b landing-border relative transition-colors duration-300">
        <div className="max-w-3xl w-full mx-auto px-6 text-center flex flex-col gap-8">
          <Reveal>
            <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">Delay Heuristics</span>
            <h2 className="text-3xl font-extrabold dash-heading">Route Delay Probability Estimator</h2>
            <p className="text-xs dash-muted mt-2">
              Select your transit route and expected boarding hour below to calculate traffic delay risks.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
          <form onSubmit={calculateDelayRisk} className="glass-panel p-6 rounded-2xl border landing-border flex flex-col gap-4 text-left">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] dash-muted font-semibold uppercase tracking-wider">Select Transit Pathway</label>
                <select
                  value={estimatorRoute}
                  onChange={(e) => setEstimatorRoute(e.target.value)}
                  className="border landing-border rounded-xl px-4 py-2.5 text-xs dash-heading bg-transparent focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
                >
                  <option value="Route A">Route A (Nathullabad to Campus)</option>
                  <option value="Route B">Route B (Rupatali to Campus)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] dash-muted font-semibold uppercase tracking-wider">Boarding Time</label>
                <select
                  value={estimatorTime}
                  onChange={(e) => setEstimatorTime(e.target.value)}
                  className="border landing-border rounded-xl px-4 py-2.5 text-xs dash-heading bg-transparent focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
                >
                  <option value="07:30 AM">07:30 AM (Morning Off-Peak)</option>
                  <option value="08:00 AM">08:00 AM (Morning Rush hour)</option>
                  <option value="08:30 AM">08:30 AM (Lecture Rush)</option>
                  <option value="01:30 PM">01:30 PM (Midday Off-Peak)</option>
                  <option value="05:15 PM">05:15 PM (Evening Exit Rush)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/35 text-white py-3 rounded-xl text-xs font-bold transition-all duration-300 shadow-md flex items-center justify-center gap-1.5"
            >
              <Clock className="h-4 w-4 text-[#D4AF37]" />
              <span>Compute Delay Probability</span>
            </button>
          </form>
          </Reveal>

          <AnimatePresence mode="wait">
            {estimatedDelay !== null && (
              <motion.div
                key={`${estimatorRoute}-${estimatorTime}-${estimatedDelay}`}
                initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -16, scale: 0.96 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="glass-panel p-5 rounded-2xl border landing-border text-left flex flex-col gap-2.5 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold dash-heading uppercase tracking-wider">Analysis Result:</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    estimatedDelay > 10
                      ? "bg-red-500/10 text-red-400 border border-red-500/25"
                      : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25"
                  }`}>
                    {estimatedDelay}% Delay Risk
                  </span>
                </div>
                <p className="text-xs dash-muted leading-relaxed font-mono">
                  {delayReason} Expected delay on this route: <strong>{estimatedDelay} minutes</strong>.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* SECTION 6 — GOOGLE MAPS TELEMETRY TIMELINE */}
      <section className="landing-surface-alt py-24 border-b landing-border relative transition-colors duration-300">
        <div className="max-w-7xl w-full mx-auto px-6 text-center flex flex-col gap-12">
          <Reveal>
            <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">commuter sequence</span>
            <h2 className="text-3xl font-extrabold dash-heading">Google Maps Telemetry Flow</h2>
            <p className="text-xs dash-muted mt-2 max-w-md mx-auto">
              How real-world live GPS positions are synced and redirectable in 4 quick steps.
            </p>
          </Reveal>

          <Stagger className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left" stagger={0.12}>
            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border relative flex flex-col gap-3 hover:-translate-y-1 transition-transform duration-300">
              <div className="text-base font-extrabold text-[#D4AF37] font-mono">01</div>
              <h4 className="font-bold dash-heading text-sm">GPS Broadcast</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                The yellow bus driver console steers and broadcasts coordinates in real-time.
              </p>
            </StaggerItem>

            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border relative flex flex-col gap-3 hover:-translate-y-1 transition-transform duration-300">
              <div className="text-base font-extrabold text-[#D4AF37] font-mono">02</div>
              <h4 className="font-bold dash-heading text-sm">Sequence Ticks</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                Stops automatically transition states from past arrived to active live locations.
              </p>
            </StaggerItem>

            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border relative flex flex-col gap-3 hover:-translate-y-1 transition-transform duration-300">
              <div className="text-base font-extrabold text-[#D4AF37] font-mono">03</div>
              <h4 className="font-bold dash-heading text-sm">Google Maps Link</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                Clickable redirection pins are computed based on the active bus coordinates.
              </p>
            </StaggerItem>

            <StaggerItem className="glass-panel p-5 rounded-xl border landing-border relative flex flex-col gap-3 hover:-translate-y-1 transition-transform duration-300">
              <div className="text-base font-extrabold text-[#D4AF37] font-mono">04</div>
              <h4 className="font-bold dash-heading text-sm">Satellite Telemetry</h4>
              <p className="text-[11px] dash-muted leading-relaxed">
                Students click links to preview real-world locations directly on satellite Maps.
              </p>
            </StaggerItem>
          </Stagger>
        </div>
      </section>
    </>
  );
}
