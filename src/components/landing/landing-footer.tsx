"use client";

import React from "react";

export default function LandingFooter() {
  return (
    <footer className="py-10 text-center text-[10px] text-slate-500 border-t border-white/5 mt-auto bg-slate-950/40">
      &copy; {new Date().getFullYear()} CampusBus • Bangladesh University (BU) Commuter Portal. All rights reserved. <br />
      <a href="https://bu.edu.bd/" target="_blank" rel="noreferrer" className="hover:text-[#D4AF37] transition-colors mt-1 inline-block">
        bu.edu.bd
      </a>
    </footer>
  );
}
