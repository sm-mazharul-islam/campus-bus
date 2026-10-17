"use client";

import React from "react";
import { Bus } from "lucide-react";

interface RegisterRoleFieldsProps {
  role: string;
  department: string;
  setDepartment: (val: string) => void;
  batch: string;
  setBatch: (val: string) => void;
  busNumber: string;
  setBusNumber: (val: string) => void;
}

export default function RegisterRoleFields({
  role,
  department,
  setDepartment,
  batch,
  setBatch,
  busNumber,
  setBusNumber,
}: RegisterRoleFieldsProps) {
  return (
    <>
      {role === "STUDENT" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
            >
              <option value="CSE">Computer Science & Engineering (CSE)</option>
              <option value="BBA">Business Administration (BBA)</option>
              <option value="EEE">Electrical & Electronic Engineering (EEE)</option>
              <option value="Math">Mathematics (Math)</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              Batch Year
            </label>
            <select
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
            >
              <option value="11th">11th Batch</option>
              <option value="12th">12th Batch</option>
              <option value="13th">13th Batch</option>
              <option value="14th">14th Batch</option>
            </select>
          </div>
        </div>
      )}

      {/* Assigned Bus Number */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
          {role === "STUDENT" ? "Primary Bus Route" : "Assigned Fleet Bus"}
        </label>
        <div className="relative">
          <select
            value={busNumber}
            onChange={(e) => setBusNumber(e.target.value)}
            className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-xs text-white focus:outline-none"
          >
            <option value="Bus 12">Bus 12 (Nathullabad route)</option>
            <option value="Bus 07">Bus 07 (Rupatali route)</option>
            <option value="Bus 99">Bus 99 (Kawnia / Sadar Road route)</option>
            <option value="Bus 03">Bus 03 (Special route)</option>
          </select>
          <Bus className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
        </div>
      </div>
    </>
  );
}
