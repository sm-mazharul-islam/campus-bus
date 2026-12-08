"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Compass, ArrowRight, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/theme/theme-toggle";

interface LandingNavbarProps {
  user?: any;
}

const links = [
  { label: "Telemetry", href: "#telemetry" },
  { label: "Fleet", href: "#fleet" },
  { label: "Roles", href: "#roles" },
  { label: "Estimator", href: "#estimator" },
  { label: "Schedule", href: "#schedule" },
  { label: "Notices", href: "#notices" },
];

export default function LandingNavbar({ user }: LandingNavbarProps) {
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.2,
  });
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 12);
  });

  useEffect(() => {
    const sections = links
      .map((link) => document.querySelector(link.href))
      .filter((el): el is Element => Boolean(el));

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(`#${entry.target.id}`);
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const solid = scrolled || mobileOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`relative transition-all duration-500 ${
          solid
            ? "backdrop-blur-xl border-b shadow-[0_10px_40px_-15px_rgba(0,0,0,0.35)]"
            : "bg-transparent border-b border-transparent"
        }`}
        style={solid ? { backgroundColor: "color-mix(in srgb, var(--background) 88%, transparent)", borderColor: "var(--border-color)" } : undefined}
      >
        <div className="max-w-7xl w-full mx-auto px-6 h-16 md:h-[4.5rem] flex items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="bg-[#003087] p-2 rounded-xl border border-[#D4AF37]/45 shadow-[0_0_12px_rgba(212,175,55,0.25)] animate-pulse-glow">
              <Compass className="h-5 w-5 text-[#D4AF37] transition-transform duration-500 group-hover:rotate-180" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-black tracking-tight dash-heading block">
                Campus<span className="text-[#D4AF37]">Bus</span>
              </span>
              <span className="text-[9px] dash-muted block tracking-[0.22em] uppercase font-mono">
                Bangladesh University
              </span>
            </div>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden lg:flex items-center gap-1">
            {links.map((link) => {
              const isActive = active === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative px-3.5 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-colors duration-300 ${
                    isActive
                      ? "text-[#D4AF37]"
                      : "dash-muted hover:text-[var(--heading)]"
                  }`}
                >
                  <span className="relative z-10">{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      className="absolute inset-0 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/25"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/40 rounded-xl text-xs font-bold text-white transition-all duration-300 shadow-md hover:shadow-[0_0_20px_rgba(212,175,55,0.2)] flex items-center gap-1.5"
              >
                <span>
                  Console (
                  {user.role === "DRIVER"
                    ? "Driver"
                    : user.role === "ADMIN"
                    ? "Admin"
                    : "Student"}
                  )
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 py-2 rounded-xl text-xs font-bold dash-muted hover:text-[var(--heading)] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="relative px-4 py-2 bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/40 rounded-xl text-xs font-bold text-white transition-all duration-300 shadow-md hover:shadow-[0_0_20px_rgba(212,175,55,0.25)]"
                >
                  Register Pass
                </Link>
              </>
            )}
          </div>

          {/* Mobile actions */}
          <div className="flex lg:hidden items-center gap-1.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="p-2 rounded-xl border dash-border dash-muted hover:text-[var(--heading)] hover:border-[#D4AF37]/30 transition-colors"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Gold scroll progress line */}
        <motion.div
          style={{ scaleX: reduce ? 1 : progress }}
          className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#003087] via-[#D4AF37] to-[#f4d068]"
        />
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="lg:hidden backdrop-blur-xl border-b shadow-2xl"
            style={{ backgroundColor: "color-mix(in srgb, var(--background) 96%, transparent)", borderColor: "var(--border-color)" }}
          >
            <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-1">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                    active === link.href
                      ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20"
                      : "dash-muted hover:text-[var(--heading)] hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </a>
              ))}

              <div className="h-px my-2" style={{ backgroundColor: "var(--border-color)" }} />

              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 bg-[#003087] border border-[#D4AF37]/40 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5"
                >
                  <span>Open Console</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold dash-muted border dash-border text-center hover:text-[var(--heading)] transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2.5 bg-[#003087] border border-[#D4AF37]/40 rounded-xl text-xs font-bold text-white text-center"
                  >
                    Register Pass
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
