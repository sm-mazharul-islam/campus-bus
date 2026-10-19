"use client";

import { useState, useEffect } from "react";
import { getBuses, createBus, updateBus, deleteBus, assignDriverToBus } from "@/actions/buses";
import { getRoutes, createRoute, deleteRoute, assignBusToRoute } from "@/actions/routes";
import { getNotifications, createNotification, deleteNotification } from "@/actions/notifications";
import { getUsers, createUser, updateUserRole, updateUserBus, deleteUser } from "@/actions/users";
import { getDriverActivities, DriverActivityData } from "@/actions/driver-activity";

export function useAdminDashboard() {
  const [buses, setBuses] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [driverActivities, setDriverActivities] = useState<DriverActivityData[]>([]);

  // Bus form states
  const [newBusNumber, setNewBusNumber] = useState("");
  const [newBusCapacity, setNewBusCapacity] = useState(50);
  const [newBusStatus, setNewBusStatus] = useState("ACTIVE");

  // Route form states
  const [newRouteName, setNewRouteName] = useState("");
  const [newRouteSchedules, setNewRouteSchedules] = useState("7:30 AM, 1:30 PM");
  const [newRouteStops, setNewRouteStops] = useState<Array<{ name: string; lat: number; lng: number; order: number }>>([]);
  const [assignedBusNumber, setAssignedBusNumber] = useState("");

  // Notification form states
  const [notifTitle, setNotifTitle] = useState("");
  const [notifMessage, setNotifMessage] = useState("");
  const [notifSuccess, setNotifSuccess] = useState(false);

  // User form states (Admin creating Student/Driver)
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("STUDENT");
  const [newUserStudentId, setNewUserStudentId] = useState("");
  const [newUserDepartment, setNewUserDepartment] = useState("");
  const [newUserBatch, setNewUserBatch] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [newUserBusNumber, setNewUserBusNumber] = useState("");
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [busData, routeData, userData, notifData, activityData] = await Promise.all([
          getBuses(),
          getRoutes(),
          getUsers(),
          getNotifications(),
          getDriverActivities(),
        ]);
        setBuses(busData);
        setRoutes(routeData);
        setUsers(userData);
        setNotifications(notifData);
        setDriverActivities(activityData);
      } catch (e) {
        console.error("Admin dashboard fetch error:", e);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateBus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBusNumber.trim()) return;
    const res = await createBus({ busNumber: newBusNumber, capacity: newBusCapacity, status: newBusStatus });
    if (res.success) {
      setBuses((prev) => [...prev, res.bus]);
      setNewBusNumber("");
      setNewBusCapacity(50);
      alert("Bus created successfully in SQL database!");
    } else {
      alert(`Error creating bus: ${res.error}`);
    }
  };

  const handleDeleteBus = async (busNumber: string) => {
    if (!confirm(`Are you sure you want to delete ${busNumber} from the database?`)) return;
    const res = await deleteBus(busNumber);
    if (res.success) setBuses((prev) => prev.filter((b) => b.busNumber !== busNumber));
  };

  const handleUpdateBusStatus = async (busNumber: string, status: string) => {
    const res = await updateBus(busNumber, { status });
    if (res.success) {
      setBuses((prev) => prev.map((b) => (b.busNumber === busNumber ? { ...b, status } : b)));
    }
  };

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRouteName.trim() || newRouteStops.length === 0) {
      alert("Please enter a route name and add at least one stop on the map!");
      return;
    }
    const schedulesArr = newRouteSchedules.split(",").map((s) => s.trim());
    const res = await createRoute({
      name: newRouteName,
      stops: JSON.stringify(newRouteStops),
      schedules: JSON.stringify(schedulesArr),
      busId: assignedBusNumber || undefined,
    });
    if (res.success) {
      setRoutes((prev) => [...prev, res.route]);
      setNewRouteName("");
      setNewRouteStops([]);
      setAssignedBusNumber("");
      alert("Route created successfully in SQL database!");
    } else {
      alert(`Error creating route: ${res.error}`);
    }
  };

  const handleDeleteRoute = async (routeId: string, routeName: string) => {
    if (!confirm(`Are you sure you want to delete route '${routeName}' from the database?`)) return;
    const res = await deleteRoute(routeId);
    if (res.success) {
      setRoutes((prev) => prev.filter((r) => r.id !== routeId));
      alert("Route deleted successfully.");
    } else {
      alert(`Error deleting route: ${res.error}`);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) return;
    const res = await createNotification(notifTitle, notifMessage);
    if (res.success && res.notification) {
      setNotifications((prev) => [res.notification, ...prev]);
      try {
        const channel = new BroadcastChannel("campusbus_realtime");
        channel.postMessage({ type: "notification", data: res.notification });
        channel.close();
      } catch (err) {}
      setNotifTitle("");
      setNotifMessage("");
      setNotifSuccess(true);
      setTimeout(() => setNotifSuccess(false), 4000);
    } else {
      alert("Failed to send notification.");
    }
  };

  const handleDeleteNotification = async (notifId: string) => {
    if (!confirm("Are you sure you want to delete this notification from the database?")) return;
    const res = await deleteNotification(notifId);
    if (res.success) {
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
    } else {
      alert("Failed to delete notification.");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) {
      alert("Name, email, and password are required.");
      return;
    }

    if (newUserRole === "STUDENT" && (!newUserStudentId || newUserStudentId.length !== 12 || !/^\d+$/.test(newUserStudentId))) {
      alert("Student ID must be exactly 12 numeric digits.");
      return;
    }

    setIsCreatingUser(true);
    const res = await createUser({
      name: newUserName,
      email: newUserEmail,
      password: newUserPassword,
      role: newUserRole,
      studentId: newUserStudentId || undefined,
      department: newUserDepartment || undefined,
      batch: newUserBatch || undefined,
      phone: newUserPhone || undefined,
      busNumber: newUserBusNumber || undefined,
    });

    setIsCreatingUser(false);

    if (res.success) {
      setUsers((prev) => [res.user, ...prev]);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserStudentId("");
      setNewUserDepartment("");
      setNewUserBatch("");
      setNewUserPhone("");
      setNewUserBusNumber("");
      alert(`User ${res.user.name} created successfully in SQL database!`);
    } else {
      alert(`Error creating user: ${res.error}`);
    }
  };

  const handleUpdateUserRole = async (userId: string, role: string) => {
    const res = await updateUserRole(userId, role);
    if (res.success) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      alert(`User role updated to ${role} in SQL database!`);
    } else {
      alert(`Error updating role: ${res.error}`);
    }
  };

  const handleUpdateUserBus = async (userId: string, busNumber: string | null) => {
    const res = await updateUserBus(userId, busNumber);
    if (res.success) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, busNumber } : u)));
      // Refresh buses to reflect any driver-bus linking in PostgreSQL
      try {
        const freshBuses = await getBuses();
        setBuses(freshBuses);
      } catch {}
      alert(`Assigned bus updated successfully in SQL database!`);
    } else {
      alert(`Error updating bus assignment: ${res.error}`);
    }
  };

  const handleAssignDriverToBus = async (busNumber: string, driverId: string | null) => {
    const res = await assignDriverToBus(busNumber, driverId);
    if (res.success) {
      // Re-fetch both buses and users from SQL database to ensure 100% synchronization
      try {
        const [freshBuses, freshUsers] = await Promise.all([getBuses(), getUsers()]);
        setBuses(freshBuses);
        setUsers(freshUsers);
      } catch {}
      alert(`Driver assigned to ${busNumber} successfully in PostgreSQL database!`);
    } else {
      alert(`Error assigning driver: ${res.error}`);
    }
  };

  const handleAssignBusToRoute = async (routeId: string, busId: string | null) => {
    const res = await assignBusToRoute(routeId, busId);
    if (res.success) {
      setRoutes((prev) => prev.map((r) => (r.id === routeId ? { ...r, busId } : r)));
      alert(`Route bus assignment updated in PostgreSQL database!`);
    } else {
      alert(`Error updating route assignment: ${res.error}`);
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to delete user '${userName}' from the database?`)) return;
    const res = await deleteUser(userId);
    if (res.success) {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      alert("User deleted from SQL database.");
    } else {
      alert(`Error deleting user: ${res.error}`);
    }
  };

  return {
    buses,
    routes,
    users,
    notifications,
    driverActivities,
    newBusNumber,
    setNewBusNumber,
    newBusCapacity,
    setNewBusCapacity,
    newBusStatus,
    setNewBusStatus,
    newRouteName,
    setNewRouteName,
    newRouteSchedules,
    setNewRouteSchedules,
    newRouteStops,
    setNewRouteStops,
    assignedBusNumber,
    setAssignedBusNumber,
    notifTitle,
    setNotifTitle,
    notifMessage,
    setNotifMessage,
    notifSuccess,
    // User CRUD states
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
    handleCreateBus,
    handleDeleteBus,
    handleUpdateBusStatus,
    handleCreateRoute,
    handleDeleteRoute,
    handleSendNotification,
    handleDeleteNotification,
    handleCreateUser,
    handleUpdateUserRole,
    handleUpdateUserBus,
    handleAssignDriverToBus,
    handleAssignBusToRoute,
    handleDeleteUser,
  };
}
