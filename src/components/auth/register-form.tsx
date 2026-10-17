"use client";

import React, { useState } from "react";
import { registerUser } from "@/actions/auth";
import { signIn, signOut } from "next-auth/react";
import Link from "next/link";
import { User, Mail, Lock, Phone, ShieldAlert } from "lucide-react";
import RegisterRoleFields from "@/components/auth/register-role-fields";

export default function RegisterForm() {
  const [role, setRole] = useState<"STUDENT" | "DRIVER">("STUDENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("CSE");
  const [batch, setBatch] = useState("11th");
  const [phone, setPhone] = useState("");
  const [busNumber, setBusNumber] = useState("Bus 12");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      setLoading(false);
      return;
    }

    if (role === "STUDENT") {
      const digitsOnly = studentId.replace(/\D/g, "");
      if (digitsOnly.length !== 12 || studentId.length !== 12) {
        setError("Student ID must be exactly 12 numeric digits");
        setLoading(false);
        return;
      }
    }

    const res = await registerUser({
      name, email, password, role, studentId,
      department: role === "STUDENT" ? department : undefined,
      batch: role === "STUDENT" ? batch : undefined,
      phone, busNumber,
    });

    if (res.error) {
      setError(res.error);
      setLoading(false);
    } else {
      try { await signOut({ redirect: false }); } catch {}
      await signIn("credentials", { email, password, callbackUrl: "/dashboard" });
    }
  };

  return (
    <div className="glass-panel p-8 rounded-2xl border border-white/5 flex flex-col gap-5">
      <div className="flex gap-2 p-1 bg-slate-950/60 border border-white/5 rounded-xl">
        {(["STUDENT", "DRIVER"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-300 cursor-pointer ${
              role === r ? "bg-[#003087] text-white border border-[#D4AF37]/20" : "text-slate-400 hover:text-white"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Full Name</label>
          <div className="relative">
            <input
              type="text"
              placeholder="e.g. Sadia Islam"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50"
              required
            />
            <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="e.g. sadia@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50"
                required
              />
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Password (min 8 chars)</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50"
                required
              />
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              {role === "STUDENT" ? "Student ID" : "Driver License ID"}
            </label>
            <input
              type="text"
              placeholder={role === "STUDENT" ? "e.g. 202204500123 (12 digits)" : "e.g. D-105"}
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Phone number</label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. +88017..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-xs text-white focus:outline-none"
                required
              />
              <Phone className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            </div>
          </div>
        </div>

        <RegisterRoleFields
          role={role}
          department={department}
          setDepartment={setDepartment}
          batch={batch}
          setBatch={setBatch}
          busNumber={busNumber}
          setBusNumber={setBusNumber}
        />

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/45 text-white py-3 rounded-xl text-xs font-bold transition-all duration-300 shadow-md flex items-center justify-center gap-2 disabled:opacity-50 mt-2 cursor-pointer"
        >
          <span>{loading ? "Registering pass..." : "Register Boarding Pass"}</span>
        </button>
      </form>

      <div className="text-center text-xs text-slate-500">
        Already have a registered pass?{" "}
        <Link href="/login" className="text-[#D4AF37] hover:underline font-semibold">
          Sign in here
        </Link>
      </div>
    </div>
  );
}
