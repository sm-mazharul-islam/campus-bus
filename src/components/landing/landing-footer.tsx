"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function LandingFooter() {
  const reduce = useReducedMotion();

  return (
    <motion.footer
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="landing-surface py-10 text-center text-[10px] dash-muted border-t landing-border mt-auto transition-colors duration-300"
    >
      &copy; {new Date().getFullYear()} CampusBus • Bangladesh University (BU) Commuter Portal. All rights reserved. <br />
      <a href="https://bu.edu.bd/" target="_blank" rel="noreferrer" className="hover:text-[#D4AF37] transition-colors mt-1 inline-block">
        bu.edu.bd
      </a>
    </motion.footer>
  );
}
