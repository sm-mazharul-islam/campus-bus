"use client";

import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import ThemeToggle from "@/components/theme/theme-toggle";
import RegisterForm from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Top right Theme Toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Background glow blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-[#003087]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-lg w-full flex flex-col gap-6 z-10 my-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <Link href="/" className="bg-[#003087] p-2.5 rounded-xl border border-[#D4AF37]/30 shadow-lg mb-2">
            <Compass className="h-6 w-6 text-[#D4AF37] animate-spin-slow" />
          </Link>
          <h2 className="text-2xl font-black text-white">Create your pass</h2>
          <p className="text-xs text-slate-400">Register for a digital boarding pass or driver console</p>
        </div>

        <RegisterForm />

        {/* Back link */}
        <Link href="/" className="text-xs text-slate-500 hover:text-white transition-colors text-center">
          &larr; Back to Landing Page
        </Link>
      </div>
    </div>
  );
}
