"use client";

import React, { useState } from "react";
import { UserPlus, Trash2, Shield, GraduationCap, Bus as BusIcon, Search, CheckCircle } from "lucide-react";

interface AdminUsersTabProps {
  users: any[];
  buses?: any[];
  currentAdminEmail?: string;
  // User form states
  newUserName: string;
  setNewUserName: (val: string) => void;
  newUserEmail: string;
  setNewUserEmail: (val: string) => void;
  newUserPassword: string;
  setNewUserPassword: (val: string) => void;
  newUserRole: string;
  setNewUserRole: (val: string) => void;
  newUserStudentId: string;
  setNewUserStudentId: (val: string) => void;
  newUserDepartment: string;
  setNewUserDepartment: (val: string) => void;
  newUserBatch: string;
  setNewUserBatch: (val: string) => void;
  newUserPhone: string;
  setNewUserPhone: (val: string) => void;
  newUserBusNumber: string;
  setNewUserBusNumber: (val: string) => void;
  isCreatingUser: boolean;
  onCreateUser: (e: React.FormEvent) => Promise<void>;
  onUpdateUserRole: (userId: string, role: string) => void;
  onUpdateUserBus: (userId: string, busNumber: string | null) => void;
  onDeleteUser: (userId: string, userName: string) => void;
}

export default function AdminUsersTab({
  users,
  buses = [],
  currentAdminEmail,
  newUserName,
  setNewUserName,
  newUserEmail,
  setNewUserEmail,
  newUserPassword,
  setNewUserPassword,
  newUserRole,
  setNewUserRole,
  newUserStudentId,
  setNewUserStudentId,
  newUserDepartment,
  setNewUserDepartment,
  newUserBatch,
  setNewUserBatch,
  newUserPhone,
  setNewUserPhone,
  newUserBusNumber,
  setNewUserBusNumber,
  isCreatingUser,
  onCreateUser,
  onUpdateUserRole,
  onUpdateUserBus,
  onDeleteUser,
}: AdminUsersTabProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [roleFilter, setRoleFilter] = useState<"ALL" | "STUDENT" | "DRIVER" | "ADMIN">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.studentId?.toLowerCase().includes(q) ||
      u.busNumber?.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const studentCount = users.filter((u) => u.role === "STUDENT").length;
  const driverCount = users.filter((u) => u.role === "DRIVER").length;
  const adminCount = users.filter((u) => u.role === "ADMIN").length;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner & Action */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="font-black text-white text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#D4AF37]" />
            User Directory & Access Authority
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Create new Students, assign Fleet Drivers, update credentials, and manage system roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#003087] to-blue-600 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer border border-[#D4AF37]/30"
        >
          <UserPlus className="h-4 w-4 text-[#D4AF37]" />
          {showAddForm ? "Close Form" : "Insert New Student / Driver"}
        </button>
      </div>

      {/* Insert User Form (Collapsible) */}
      {showAddForm && (
        <form
          onSubmit={onCreateUser}
          className="glass-panel p-6 rounded-2xl border border-[#D4AF37]/30 bg-slate-950/80 shadow-2xl flex flex-col gap-4 animate-in fade-in slide-in-from-top-4 duration-300"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-emerald-400" />
              Register New Account into Database
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">Role: {newUserRole}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* Role selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 font-semibold">Account Role *</label>
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="STUDENT">🎓 STUDENT</option>
                <option value="DRIVER">🚍 DRIVER</option>
                <option value="ADMIN">🛡️ ADMIN</option>
              </select>
            </div>

            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 font-semibold">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Tanvir Ahmed"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 font-semibold">Email Address *</label>
              <input
                type="email"
                required
                placeholder="e.g. tanvir@campusbus.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 font-semibold">Password *</label>
              <input
                type="password"
                required
                placeholder="Min 6 characters"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Student ID / License */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 font-semibold">
                {newUserRole === "STUDENT" ? "Student ID (12 Digits) *" : "Driver / Staff ID"}
              </label>
              <input
                type="text"
                placeholder={newUserRole === "STUDENT" ? "123456789012" : "D-105"}
                value={newUserStudentId}
                onChange={(e) => setNewUserStudentId(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 font-semibold">Phone Number</label>
              <input
                type="text"
                placeholder="+8801700000000"
                value={newUserPhone}
                onChange={(e) => setNewUserPhone(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {newUserRole === "STUDENT" && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-semibold">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. CSE, EEE, BBA"
                    value={newUserDepartment}
                    onChange={(e) => setNewUserDepartment(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-semibold">Batch</label>
                  <input
                    type="text"
                    placeholder="e.g. 11th"
                    value={newUserBatch}
                    onChange={(e) => setNewUserBatch(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </>
            )}

            {/* Assigned Bus Pass */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 font-semibold">
                {newUserRole === "DRIVER" ? "Assigned Fleet Bus" : "Assigned Bus Pass"}
              </label>
              <select
                value={newUserBusNumber}
                onChange={(e) => setNewUserBusNumber(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
              >
                <option value="">None / Unassigned</option>
                {buses.map((b: any) => (
                  <option key={b.id || b.busNumber} value={b.busNumber}>
                    {b.busNumber} ({b.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreatingUser}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircle className="h-4 w-4" />
              {isCreatingUser ? "Saving to SQL Database..." : "Save to PostgreSQL Database"}
            </button>
          </div>
        </form>
      )}

      {/* Directory Filter Chips & Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setRoleFilter("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              roleFilter === "ALL" ? "bg-[#003087] text-white border border-[#D4AF37]/40 shadow-md" : "text-slate-400 hover:text-white bg-slate-900/60"
            }`}
          >
            All Accounts ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setRoleFilter("STUDENT")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              roleFilter === "STUDENT" ? "bg-blue-600 text-white border border-blue-400/40 shadow-md" : "text-slate-400 hover:text-white bg-slate-900/60"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Students ({studentCount})
          </button>
          <button
            type="button"
            onClick={() => setRoleFilter("DRIVER")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              roleFilter === "DRIVER" ? "bg-amber-600 text-white border border-amber-400/40 shadow-md" : "text-slate-400 hover:text-white bg-slate-900/60"
            }`}
          >
            <BusIcon className="h-3.5 w-3.5" />
            Drivers ({driverCount})
          </button>
          <button
            type="button"
            onClick={() => setRoleFilter("ADMIN")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              roleFilter === "ADMIN" ? "bg-purple-600 text-white border border-purple-400/40 shadow-md" : "text-slate-400 hover:text-white bg-slate-900/60"
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            Admins ({adminCount})
          </button>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search name, email, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
      </div>

      {/* User Directory Table */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-slate-400 font-semibold">
                <th className="pb-3 pr-2">User Details</th>
                <th className="pb-3 pr-2">Email Address</th>
                <th className="pb-3 pr-2">Student / License ID</th>
                <th className="pb-3 pr-2">Assigned Bus</th>
                <th className="pb-3 pr-2">Department</th>
                <th className="pb-3 pr-2">Role Authority</th>
                <th className="pb-3 pr-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                    No users found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u: any) => {
                  const isCurrentAdmin = Boolean(currentAdminEmail && u.email?.toLowerCase() === currentAdminEmail.toLowerCase());
                  return (
                    <tr
                      key={u.id}
                      className={`border-b border-white/5 hover:bg-white/5 transition-colors ${
                        isCurrentAdmin ? "bg-[#003087]/15 border-l-2 border-l-[#D4AF37]" : ""
                      }`}
                    >
                      <td className="py-3.5 pr-2 font-bold text-white flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#003087] to-[#D4AF37]/50 flex items-center justify-center font-bold text-white text-[11px] shadow-sm">
                          {u.name?.charAt(0) || "U"}
                        </div>
                        <div className="flex flex-col">
                          <span className="flex items-center gap-1.5">
                            {u.name}
                            {isCurrentAdmin && (
                              <span className="text-[9px] bg-[#D4AF37]/20 text-[#D4AF37] px-1.5 py-0.5 rounded font-mono font-bold">
                                YOU
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 pr-2 text-slate-300 font-mono">{u.email}</td>
                      <td className="py-3.5 pr-2 font-mono text-[#D4AF37] font-semibold">{u.studentId || "—"}</td>
                      <td className="py-3.5 pr-2">
                        <select
                          value={u.busNumber || ""}
                          onChange={(e) => onUpdateUserBus(u.id, e.target.value || null)}
                          className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-[11px] text-sky-400 font-semibold focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                          title="Assign bus pass / driver route directly in database"
                        >
                          <option value="">Unassigned</option>
                          {buses.map((b: any) => (
                            <option key={b.id || b.busNumber} value={b.busNumber}>
                              {b.busNumber} {b.status === "MAINTENANCE" ? "(Maint.)" : ""}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 pr-2 text-slate-400">
                        {u.role === "STUDENT" ? `${u.department || ""} ${u.batch ? `(${u.batch})` : ""}` : u.department || "—"}
                      </td>
                      <td className="py-3.5 pr-2">
                        <select
                          value={u.role}
                          onChange={(e) => onUpdateUserRole(u.id, e.target.value)}
                          className={`border rounded px-2.5 py-1 text-[10px] font-bold focus:outline-none transition-all duration-300 cursor-pointer ${
                            u.role === "ADMIN"
                              ? "bg-purple-500/10 text-purple-300 border-purple-500/30"
                              : u.role === "DRIVER"
                              ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                              : "bg-blue-500/10 text-blue-300 border-blue-500/30"
                          }`}
                        >
                          <option value="STUDENT" className="bg-slate-950 text-white">STUDENT</option>
                          <option value="DRIVER" className="bg-slate-950 text-white">DRIVER</option>
                          <option value="ADMIN" className="bg-slate-950 text-white">ADMIN</option>
                        </select>
                      </td>
                      <td className="py-3.5 pr-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteUser(u.id, u.name)}
                          disabled={isCurrentAdmin}
                          title={isCurrentAdmin ? "Cannot delete yourself" : "Delete user account"}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
