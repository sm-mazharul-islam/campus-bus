"use client";

import { useState, useEffect } from "react";
import { getBuses, createBus, updateBus, deleteBus } from "@/actions/buses";
import { getRoutes, createRoute, deleteRoute } from "@/actions/routes";
import { createNotification } from "@/actions/notifications";
import { getUsers, updateUserRole } from "@/actions/users";

export function useAdminDashboard() {
  const [buses, setBuses] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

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

  useEffect(() => {
    async function fetchData() {
      try {
        const [busData, routeData, userData] = await Promise.all([
          getBuses(),
          getRoutes(),
          getUsers(),
        ]);
        setBuses(busData);
        setRoutes(routeData);
        setUsers(userData);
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
      alert("Bus created successfully!");
    } else {
      alert(`Error creating bus: ${res.error}`);
    }
  };

  const handleDeleteBus = async (busNumber: string) => {
    if (!confirm(`Are you sure you want to delete ${busNumber}?`)) return;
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
      alert("Route created successfully!");
    } else {
      alert(`Error creating route: ${res.error}`);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) return;
    const res = await createNotification(notifTitle, notifMessage);
    if (res.success && res.notification) {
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

  const handleUpdateUserRole = async (userId: string, role: string) => {
    const res = await updateUserRole(userId, role);
    if (res.success) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      alert(`User role updated to ${role} successfully!`);
    } else {
      alert(`Error updating role: ${res.error}`);
    }
  };

  return {
    buses,
    routes,
    users,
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
    handleCreateBus,
    handleDeleteBus,
    handleUpdateBusStatus,
    handleCreateRoute,
    handleSendNotification,
    handleUpdateUserRole,
  };
}
