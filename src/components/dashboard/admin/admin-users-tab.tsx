"use client";

import React from "react";

interface AdminUsersTabProps {
  users: any[];
  onUpdateUserRole: (userId: string, role: string) => void;
}

export default function AdminUsersTab({ users, onUpdateUserRole }: AdminUsersTabProps) {
  return (
    <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h3 className="font-bold text-white text-base">User Directory & Role Authority</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Manage registered campus users and promote driver or admin privileges</p>
        </div>
        <div className="text-xs text-slate-400 bg-slate-900 border border-white/5 px-3 py-1.5 rounded-xl">
          Total Accounts: <strong className="text-[#D4AF37]">{users.length}</strong>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-slate-400 font-semibold">
              <th className="pb-3 pr-2">Full Name</th>
              <th className="pb-3 pr-2">Email Address</th>
              <th className="pb-3 pr-2">Student / License ID</th>
              <th className="pb-3 pr-2">Department / Batch</th>
              <th className="pb-3 pr-2">Phone Number</th>
              <th className="pb-3 pr-2">System Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-3.5 pr-2 font-bold text-white flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#003087] to-[#D4AF37]/50 flex items-center justify-center font-bold text-white text-[10px]">
                    {u.name.charAt(0)}
                  </div>
                  <span>{u.name}</span>
                </td>
                <td className="py-3.5 pr-2 text-slate-300">{u.email}</td>
                <td className="py-3.5 pr-2 font-mono text-[#D4AF37] font-semibold">{u.studentId || "N/A"}</td>
                <td className="py-3.5 pr-2 text-slate-400">
                  {u.role === "STUDENT" ? `${u.department || ""} (${u.batch || ""})` : u.department || "N/A"}
                </td>
                <td className="py-3.5 pr-2 text-slate-400">{u.phone || "N/A"}</td>
                <td className="py-3.5 pr-2">
                  <select
                    value={u.role}
                    onChange={(e) => onUpdateUserRole(u.id, e.target.value)}
                    className={`border rounded px-2.5 py-1 text-[10px] font-bold focus:outline-none transition-all duration-300 ${
                      u.role === "ADMIN"
                        ? "bg-red-500/10 text-red-400 border-red-500/30"
                        : u.role === "DRIVER"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        : "bg-blue-500/10 text-blue-400 border-blue-500/30"
                    }`}
                  >
                    <option value="STUDENT" className="bg-slate-950 text-white">STUDENT</option>
                    <option value="DRIVER" className="bg-slate-950 text-white">DRIVER</option>
                    <option value="ADMIN" className="bg-slate-950 text-white">ADMIN</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
