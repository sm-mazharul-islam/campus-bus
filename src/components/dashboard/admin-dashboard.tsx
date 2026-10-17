"use client";

import React, { useState } from "react";
import { signOut } from "next-auth/react";
import AdminHeader from "./admin/admin-header";
import AdminOverviewCharts from "./admin/admin-overview-charts";
import AdminBusesTab from "./admin/admin-buses-tab";
import AdminRoutesTab from "./admin/admin-routes-tab";
import AdminNotificationsTab from "./admin/admin-notifications-tab";
import AdminUsersTab from "./admin/admin-users-tab";
import { useAdminDashboard } from "./admin/use-admin-dashboard";

interface AdminDashboardProps {
  user: {
    name: string;
    studentId?: string | null;
    department?: string | null;
  };
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<"overview" | "buses" | "routes" | "notifications" | "users">("overview");
  const admin = useAdminDashboard();

  const activeBusesCount = admin.buses.filter((b) => b.status === "ACTIVE").length;
  const maintenanceCount = admin.buses.filter((b) => b.status === "MAINTENANCE").length;
  const inactiveBusesCount = admin.buses.filter((b) => b.status === "INACTIVE").length;

  const totalStopsCount = admin.routes.reduce((acc, r) => {
    try {
      const stops = typeof r.stops === "string" ? JSON.parse(r.stops) : r.stops;
      return acc + (Array.isArray(stops) ? stops.length : 0);
    } catch {
      return acc;
    }
  }, 0);

  const fleetStatusData = [
    { name: "Active", count: activeBusesCount },
    { name: "Inactive", count: inactiveBusesCount },
    { name: "Maintenance", count: maintenanceCount },
  ];

  const routeStopsData = admin.routes.map((r) => {
    let count = 0;
    try {
      const stops = typeof r.stops === "string" ? JSON.parse(r.stops) : r.stops;
      count = Array.isArray(stops) ? stops.length : 0;
    } catch {}
    return { name: r.name.split(" to ")[0] || r.name, stops: count };
  });

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col font-sans">
      <AdminHeader
        user={user}
        onLogout={() => signOut({ callbackUrl: "/login" })}
        totalBuses={admin.buses.length}
        activeBusesCount={activeBusesCount}
        maintenanceCount={maintenanceCount}
        totalStopsCount={totalStopsCount}
      />

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6">
        <div className="flex gap-2 border-b border-white/5 pb-2">
          {(["overview", "buses", "routes", "notifications", "users"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                activeSubTab === tab ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-lg" : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {tab === "overview" ? "Analytics Overview" : tab === "users" ? "User Directory" : tab}
            </button>
          ))}
        </div>

        <div className="flex-1 flex flex-col gap-6">
          {activeSubTab === "overview" && <AdminOverviewCharts fleetStatusData={fleetStatusData} routeStopsData={routeStopsData} />}

          {activeSubTab === "buses" && (
            <AdminBusesTab
              buses={admin.buses}
              newBusNumber={admin.newBusNumber}
              setNewBusNumber={admin.setNewBusNumber}
              newBusCapacity={admin.newBusCapacity}
              setNewBusCapacity={admin.setNewBusCapacity}
              newBusStatus={admin.newBusStatus}
              setNewBusStatus={admin.setNewBusStatus}
              onCreateBus={admin.handleCreateBus}
              onUpdateBusStatus={admin.handleUpdateBusStatus}
              onDeleteBus={admin.handleDeleteBus}
            />
          )}

          {activeSubTab === "routes" && (
            <AdminRoutesTab
              buses={admin.buses}
              routes={admin.routes}
              newRouteName={admin.newRouteName}
              setNewRouteName={admin.setNewRouteName}
              newRouteSchedules={admin.newRouteSchedules}
              setNewRouteSchedules={admin.setNewRouteSchedules}
              assignedBusNumber={admin.assignedBusNumber}
              setAssignedBusNumber={admin.setAssignedBusNumber}
              newRouteStops={admin.newRouteStops}
              onAddStop={(stop) => admin.setNewRouteStops((p) => [...p, { ...stop, order: p.length + 1 }])}
              onCreateRoute={admin.handleCreateRoute}
            />
          )}

          {activeSubTab === "notifications" && (
            <AdminNotificationsTab
              notifTitle={admin.notifTitle}
              setNotifTitle={admin.setNotifTitle}
              notifMessage={admin.notifMessage}
              setNotifMessage={admin.setNotifMessage}
              notifSuccess={admin.notifSuccess}
              onSendNotification={admin.handleSendNotification}
            />
          )}

          {activeSubTab === "users" && <AdminUsersTab users={admin.users} onUpdateUserRole={admin.handleUpdateUserRole} />}
        </div>
      </div>
    </div>
  );
}
