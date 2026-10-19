"use client";

import React, { useState } from "react";
import { Compass, ShieldAlert, CheckCircle2, AlertTriangle, Send } from "lucide-react";

interface DriverSosPanelProps {
  myBus: any | null;
  onSOSAlert: (issueText: string) => Promise<void>;
  onWithdrawSOS: () => Promise<void>;
}

export default function DriverSosPanel({ myBus, onSOSAlert, onWithdrawSOS }: DriverSosPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState("Mechanical Failure / Engine Trouble");
  const [issueDetails, setIssueDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showIssueForm, setShowIssueForm] = useState(false);

  const categories = [
    "Mechanical Failure / Engine Trouble",
    "Flat Tire / Puncture",
    "Heavy Traffic Jam / Gridlock",
    "Medical Emergency / First Aid",
    "Road Blockage / Accident",
    "Adverse Weather / Waterlogging",
  ];

  const handleTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullIssue = issueDetails.trim()
      ? `${selectedCategory}: ${issueDetails.trim()}`
      : selectedCategory;
    setIsSubmitting(true);
    await onSOSAlert(fullIssue);
    setIsSubmitting(false);
    setShowIssueForm(false);
    setIssueDetails("");
  };

  const isEmergencyActive = Boolean(myBus?.emergencySosActive);

  return (
    <div className="flex flex-col gap-4">
      {/* Route Emergency SOS Card */}
      <div
        className={`glass-panel p-5 rounded-2xl border transition-all ${
          isEmergencyActive
            ? "border-red-500/50 bg-red-950/20 shadow-red-950/30 shadow-xl"
            : "border-red-500/20 bg-red-500/5"
        }`}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2.5 rounded-xl ${isEmergencyActive ? "bg-red-500 text-white animate-pulse" : "bg-red-500/20 text-red-400"}`}>
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm">
              {isEmergencyActive ? "Active Transit Emergency SOS" : "Emergency Broadcast SOS"}
            </h4>
            <p className="text-[10px] text-slate-400">
              {isEmergencyActive
                ? "Emergency alert is currently broadcasting to students and admin console."
                : "Report delays, mechanical issues, or road blocks to all passengers."}
            </p>
          </div>
        </div>

        {isEmergencyActive ? (
          /* Active SOS Status with Withdraw Option */
          <div className="flex flex-col gap-3 pt-2 border-t border-red-500/20">
            <div className="bg-red-900/30 border border-red-500/40 rounded-xl p-3 flex flex-col gap-1.5 text-left">
              <div className="flex items-center gap-1.5 text-red-300 font-bold text-xs">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                <span>Reported Transit Issue:</span>
              </div>
              <p className="text-white text-xs pl-5 font-medium leading-relaxed">
                {myBus?.emergencyIssue || "Emergency delay broadcasted by driver."}
              </p>
              {myBus?.emergencyReportedAt && (
                <span className="text-[10px] text-red-300/70 pl-5 font-mono">
                  Reported at: {new Date(myBus.emergencyReportedAt).toLocaleTimeString()}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={async () => {
                if (confirm("Are you sure you want to withdraw this emergency and resume normal operation?")) {
                  setIsSubmitting(true);
                  await onWithdrawSOS();
                  setIsSubmitting(false);
                }
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isSubmitting ? "Withdrawing..." : "Withdraw / Resolve SOS Delay"}</span>
            </button>
          </div>
        ) : (
          /* Trigger Form with Issue Selector */
          <div className="flex flex-col gap-3">
            {!showIssueForm ? (
              <button
                type="button"
                onClick={() => setShowIssueForm(true)}
                className="w-full bg-red-600 hover:bg-red-500 text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <AlertTriangle className="h-4 w-4" />
                <span>Trigger Emergency SOS (Specify Issue)</span>
              </button>
            ) : (
              <form onSubmit={handleTrigger} className="flex flex-col gap-3 pt-2 border-t border-white/10 text-left">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">
                    Select Issue Category:
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-400 cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">
                    Describe Issue Details (Optional):
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Left rear tire punctured near Choumatha; waiting for maintenance..."
                    value={issueDetails}
                    onChange={(e) => setIssueDetails(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400 resize-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowIssueForm(false)}
                    className="flex-1 py-2 rounded-xl text-xs text-slate-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-2 bg-red-600 hover:bg-red-500 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all shadow cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isSubmitting ? "Broadcasting..." : "Broadcast SOS Alert"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* OpenStreetMap Verification Card */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#D4AF37]" />
          <h4 className="font-bold text-white text-sm">OpenStreetMap Verification</h4>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Verify that your published coordinates are publicly viewable on OpenStreetMap without paid APIs.
        </p>
        {myBus && (
          <a
            href={`https://www.openstreetmap.org/?mlat=${myBus.currentLat}&mlon=${myBus.currentLng}#map=16/${myBus.currentLat}/${myBus.currentLng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
          >
            🗺️ Open Live OpenStreetMap Location
          </a>
        )}
      </div>
    </div>
  );
}
