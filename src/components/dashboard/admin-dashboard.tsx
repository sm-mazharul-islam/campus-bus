"use client";

import React, { useState } from "react";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Activity,
  Bus as BusIcon,
  Route as RouteIcon,
  Bell,
  Users,
} from "lucide-react";
import DashboardShell, { DashboardNavItem } from "./dashboard-shell";
import AdminStats from "./admin/admin-stats";
import AdminOverviewCharts from "./admin/admin-overview-charts";
import AdminSqlAnalyticsPanel from "./admin/admin-sql-analytics-panel";
import AdminBusesTab from "./admin/admin-buses-tab";
import AdminRoutesTab from "./admin/admin-routes-tab";
import AdminNotificationsTab from "./admin/admin-notifications-tab";
import AdminUsersTab from "./admin/admin-users-tab";
import AdminActivityTab from "./admin/admin-activity-tab";
import { useAdminDashboard } from "./admin/use-admin-dashboard";

interface AdminDashboardProps {
  user: {
    name: string;
    email?: string | null;
    studentId?: string | null;
    department?: string | null;
  };
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<"overview" | "buses" | "routes" | "notifications" | "users" | "activity">("overview");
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

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Analytics Overview", icon: LayoutDashboard },
    { id: "activity", label: "Driver Trips", icon: Activity },
    { id: "buses", label: "Fleet Inventory", icon: BusIcon },
    { id: "routes", label: "Routes & Stops", icon: RouteIcon },
    { id: "notifications", label: "Broadcasts", icon: Bell, badge: admin.notifications.length },
    { id: "users", label: "User Directory", icon: Users },
  ];

  return (
    <DashboardShell
      user={{ name: user.name, subtitle: user.email || "Campus Transport Admin" }}
      roleLabel="Administrator"
      title="Administrator Console"
      navItems={navItems}
      activeId={activeSubTab}
      onNavigate={(id) => setActiveSubTab(id as typeof activeSubTab)}
      onLogout={() => signOut({ callbackUrl: "/login" })}
    >
      <div className="flex flex-col gap-6">
        <AdminStats
          totalBuses={admin.buses.length}
          activeBusesCount={activeBusesCount}
          maintenanceCount={maintenanceCount}
          totalStopsCount={totalStopsCount}
        />

        <div className="flex-1 flex flex-col gap-6">
          {activeSubTab === "overview" && (
            <>
              <AdminOverviewCharts fleetStatusData={fleetStatusData} routeStopsData={routeStopsData} />
              <AdminSqlAnalyticsPanel />
            </>
          )}

          {activeSubTab === "activity" && (
            <AdminActivityTab
              driverActivities={admin.driverActivities}
              buses={admin.buses}
              routes={admin.routes}
            />
          )}

          {activeSubTab === "buses" && (
            <AdminBusesTab
              buses={admin.buses}
              users={admin.users}
              newBusNumber={admin.newBusNumber}
              setNewBusNumber={admin.setNewBusNumber}
              newBusCapacity={admin.newBusCapacity}
              setNewBusCapacity={admin.setNewBusCapacity}
              newBusStatus={admin.newBusStatus}
              setNewBusStatus={admin.setNewBusStatus}
              onCreateBus={admin.handleCreateBus}
              onUpdateBusStatus={admin.handleUpdateBusStatus}
              onAssignDriver={admin.handleAssignDriverToBus}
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
              onDeleteRoute={admin.handleDeleteRoute}
              onAssignBusToRoute={admin.handleAssignBusToRoute}
            />
          )}

          {activeSubTab === "notifications" && (
            <AdminNotificationsTab
              notifications={admin.notifications}
              notifTitle={admin.notifTitle}
              setNotifTitle={admin.setNotifTitle}
              notifMessage={admin.notifMessage}
              setNotifMessage={admin.setNotifMessage}
              notifSuccess={admin.notifSuccess}
              onSendNotification={admin.handleSendNotification}
              onDeleteNotification={admin.handleDeleteNotification}
            />
          )}

          {activeSubTab === "users" && (
            <AdminUsersTab
              users={admin.users}
              buses={admin.buses}
              currentAdminEmail={user.email || undefined}
              newUserName={admin.newUserName}
              setNewUserName={admin.setNewUserName}
              newUserEmail={admin.newUserEmail}
              setNewUserEmail={admin.setNewUserEmail}
              newUserPassword={admin.newUserPassword}
              setNewUserPassword={admin.setNewUserPassword}
              newUserRole={admin.newUserRole}
              setNewUserRole={admin.setNewUserRole}
              newUserStudentId={admin.newUserStudentId}
              setNewUserStudentId={admin.setNewUserStudentId}
              newUserDepartment={admin.newUserDepartment}
              setNewUserDepartment={admin.setNewUserDepartment}
              newUserBatch={admin.newUserBatch}
              setNewUserBatch={admin.setNewUserBatch}
              newUserPhone={admin.newUserPhone}
              setNewUserPhone={admin.setNewUserPhone}
              newUserBusNumber={admin.newUserBusNumber}
              setNewUserBusNumber={admin.setNewUserBusNumber}
              isCreatingUser={admin.isCreatingUser}
              onCreateUser={admin.handleCreateUser}
              onUpdateUserRole={admin.handleUpdateUserRole}
              onUpdateUserBus={admin.handleUpdateUserBus}
              onDeleteUser={admin.handleDeleteUser}
            />
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
