"use client";

import React, { useState, useEffect } from "react";
import { getBuses } from "@/actions/buses";
import { getRoutes } from "@/actions/routes";
import { getNotifications } from "@/actions/notifications";
import { updateUserBus } from "@/actions/users";
import { signOut } from "next-auth/react";
import { Compass, MessageSquare, Bell, LayoutDashboard } from "lucide-react";
import DashboardShell, { DashboardNavItem } from "./dashboard-shell";
import StudentProfileSidebar from "./student/student-profile-sidebar";
import StudentOverview from "./student/student-overview";
import StudentFleetList from "./student/student-fleet-list";
import StudentRoutePassFinder from "./student/student-route-pass-finder";
import StudentAiChat from "./student/student-ai-chat";
import StudentNotificationsTab from "./student/student-notifications-tab";
import BusMap from "@/components/map/bus-map";

interface StudentDashboardProps {
  user: {
    id?: string;
    name: string;
    email?: string | null;
    studentId?: string | null;
    department?: string | null;
    batch?: string | null;
    busNumber?: string | null;
    phone?: string | null;
  };
}

export default function StudentDashboard({ user }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "track" | "ai-chat" | "notifications">(
    "overview"
  );
  const [buses, setBuses] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [assignedBus, setAssignedBus] = useState<string | null>(user.busNumber || null);
  const [selectedBusNumber, setSelectedBusNumber] = useState<string | null>(user.busNumber || null);

  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "Hello! I am your CampusBus assistant. Ask me anything about bus schedules, stops, or active statuses." },
  ]);
  const [currentInput, setCurrentInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const handleApplyBus = async (busNumber: string) => {
    const userIdentifier = user.id || user.email;
    if (userIdentifier) {
      const res = await updateUserBus(userIdentifier, busNumber);
      if (res.success) {
        setAssignedBus(busNumber);
        setSelectedBusNumber(busNumber);
        return { success: true };
      }
      return { error: res.error || "Failed to update bus pass in database." };
    }
    return { error: "User session not identified. Please refresh or re-login." };
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const [busData, routeData, notifData] = await Promise.all([
          getBuses(),
          getRoutes(),
          getNotifications(),
        ]);
        setBuses(busData);
        setRoutes(routeData);
        setNotifications(notifData);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    }
    fetchData();

    // Check if user followed a shared live driver tracking link (e.g. ?bus=Bus%2012)
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const sharedBus = urlParams.get("bus") || urlParams.get("track");
      if (sharedBus) {
        setSelectedBusNumber(sharedBus);
      }
    }

    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      const channel = new BroadcastChannel("campusbus_realtime");
      channel.onmessage = (event) => {
        if (!event.data) return;
        if (event.data.type === "notification") {
          setNotifications((prev) => [event.data.data, ...prev]);
        } else if (event.data.type === "location-update") {
          const { busNumber, lat, lng, isTracking, trackingStatus, speedKmH, lastUpdated } = event.data.data;
          setBuses((prev) =>
            prev.map((b) =>
              b.busNumber === busNumber
                ? {
                    ...b,
                    currentLat: lat,
                    currentLng: lng,
                    isTracking: isTracking !== undefined ? isTracking : b.isTracking,
                    trackingStatus: trackingStatus || b.trackingStatus,
                    speedKmH: speedKmH !== undefined ? speedKmH : b.speedKmH,
                    lastLocationUpdate: lastUpdated || new Date().toISOString(),
                  }
                : b
            )
          );
        }
      };
      return () => channel.close();
    } catch (err) {
      console.warn("BroadcastChannel failed:", err);
    }
  }, []);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim()) return;
    const userText = currentInput;
    setChatMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setCurrentInput("");
    setIsChatLoading(true);
    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });
      const data = await res.json();
      setChatMessages((prev) => [...prev, { sender: "ai", text: data.response || "No response received." }]);
    } catch {
      setChatMessages((prev) => [...prev, { sender: "ai", text: "Sorry, I had trouble communicating with the server." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const toggleFavorite = (busNumber: string) => {
    setFavorites((prev) =>
      prev.includes(busNumber) ? prev.filter((b) => b !== busNumber) : [...prev, busNumber]
    );
  };

  const activeBusCount = buses.filter((bus) => bus.status === "ACTIVE").length;

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "track", label: "Live Map Tracker", icon: Compass },
    { id: "ai-chat", label: "AI Chat Assistant", icon: MessageSquare },
    { id: "notifications", label: "Notifications", icon: Bell, badge: notifications.length },
  ];

  const handleNavigate = (id: string) => {
    setActiveTab(id as typeof activeTab);
  };

  return (
    <DashboardShell
      user={{
        name: user.name,
        subtitle: [user.studentId, user.department].filter(Boolean).join(" • ") || "Student",
      }}
      roleLabel="Student"
      title="Student Console"
      navItems={navItems}
      activeId={activeTab}
      onNavigate={handleNavigate}
      onLogout={() => signOut({ callbackUrl: "/login" })}
      fill={activeTab === "overview"}
    >
      {activeTab === "overview" ? (
        <StudentOverview
          buses={buses}
          routes={routes}
          assignedBus={assignedBus}
          selectedBusNumber={selectedBusNumber}
          setSelectedBusNumber={setSelectedBusNumber}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          onApplyBus={handleApplyBus}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <StudentProfileSidebar
            user={user}
            assignedBus={assignedBus}
            activeBuses={activeBusCount}
            totalRoutes={routes.length}
          />

          <div className="lg:col-span-3 flex flex-col gap-6">
            {activeTab === "track" && (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2 flex flex-col gap-6">
                    <BusMap
                      buses={buses}
                      selectedBusNumber={selectedBusNumber}
                      routes={routes}
                      onApplyBus={handleApplyBus}
                      currentAssignedBus={assignedBus}
                    />
                  </div>

                  <StudentFleetList
                    buses={buses}
                    routes={routes}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    selectedBusNumber={selectedBusNumber}
                    setSelectedBusNumber={setSelectedBusNumber}
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                  />
                </div>

                <StudentRoutePassFinder
                  routes={routes}
                  buses={buses}
                  assignedBus={assignedBus}
                  onApplyBus={handleApplyBus}
                />
              </div>
            )}

            {activeTab === "ai-chat" && (
              <StudentAiChat
                chatMessages={chatMessages}
                currentInput={currentInput}
                setCurrentInput={setCurrentInput}
                isChatLoading={isChatLoading}
                onSendChat={handleSendChat}
              />
            )}

            {activeTab === "notifications" && (
              <StudentNotificationsTab notifications={notifications} />
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
