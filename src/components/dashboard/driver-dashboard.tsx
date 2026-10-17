"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Navigation,
  Compass,
  ShieldAlert,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  LogOut,
  Radio,
  Smartphone,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Clock,
  Layers,
  ArrowRight,
} from "lucide-react";
import { getBuses, updateBusLocation, setBusTrackingStatus, BusTrackingData } from "@/actions/buses";
import { getRoutes } from "@/actions/routes";
import { createNotification } from "@/actions/notifications";
import { signOut } from "next-auth/react";
import BusMap from "../map/bus-map";
import ThemeToggle from "../theme/theme-toggle";
import GoogleMapsLocationPreview from "./google-maps-location-preview";

interface DriverDashboardProps {
  user: {
    name: string;
    studentId?: string | null; // Represents Driver ID
    busNumber?: string | null;
  };
}

export default function DriverDashboard({ user }: DriverDashboardProps) {
  const [buses, setBuses] = useState<BusTrackingData[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [myBus, setMyBus] = useState<BusTrackingData | null>(null);
  const [myRoute, setMyRoute] = useState<any | null>(null);

  // Master Tracking Sharing State
  const [isSharingLiveGPS, setIsSharingLiveGPS] = useState(false);
  const [trackingMode, setTrackingMode] = useState<"simulator" | "device_gps">("simulator");
  const [deviceGpsError, setDeviceGpsError] = useState<string | null>(null);
  const [deviceGpsAccuracy, setDeviceGpsAccuracy] = useState<number | null>(null);
  const [currentSpeed, setCurrentSpeed] = useState<number>(24);
  const [totalUpdatesSent, setTotalUpdatesSent] = useState(0);
  const [lastBroadcastTime, setLastBroadcastTime] = useState<string | null>(null);

  // Simulator controls
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [steeringAngle, setSteeringAngle] = useState(0);

  const watchIdRef = useRef<number | null>(null);

  // 1. Fetch initial bus and route data
  useEffect(() => {
    async function fetchData() {
      const busData = await getBuses();
      setBuses(busData);
      const matchedBus = busData.find((b) => b.busNumber === user.busNumber);
      if (matchedBus) {
        setMyBus(matchedBus);
        setIsSharingLiveGPS(matchedBus.isTracking ?? true);
      }

      const routeData = await getRoutes();
      setRoutes(routeData);
      const matchedRoute = routeData.find((r: any) => r.busId === user.busNumber);
      setMyRoute(matchedRoute || null);
    }
    fetchData();

    // Poll every 3 seconds to stay synced with other drivers
    const interval = setInterval(async () => {
      try {
        const busData = await getBuses();
        setBuses(busData);
        const matchedBus = busData.find((b) => b.busNumber === user.busNumber);
        if (matchedBus) {
          setMyBus((prev) => (prev ? { ...prev, ...matchedBus } : matchedBus));
        }
      } catch (e) {}
    }, 3000);

    return () => clearInterval(interval);
  }, [user.busNumber]);

  // 2. Broadcast function helper
  const publishLocationUpdate = async (lat: number, lng: number, speed: number = 25) => {
    if (!myBus) return;

    const roundedLat = parseFloat(lat.toFixed(5));
    const roundedLng = parseFloat(lng.toFixed(5));

    // Update server & database
    const res = await updateBusLocation(myBus.busNumber, roundedLat, roundedLng, "SHARING_LIVE", speed);

    const nowStr = new Date().toLocaleTimeString();
    setLastBroadcastTime(nowStr);
    setTotalUpdatesSent((prev) => prev + 1);

    setMyBus((prev) => (prev ? { ...prev, currentLat: roundedLat, currentLng: roundedLng, isTracking: true } : null));

    // Broadcast realtime event
    try {
      const channel = new BroadcastChannel("campusbus_realtime");
      channel.postMessage({
        type: "location-update",
        data: {
          busNumber: myBus.busNumber,
          lat: roundedLat,
          lng: roundedLng,
          isTracking: true,
          trackingStatus: "SHARING_LIVE",
          speedKmH: speed,
          lastUpdated: new Date().toISOString(),
        },
      });
      channel.close();
    } catch (e) {
      console.warn("BroadcastChannel error:", e);
    }
  };

  // 3. Master Toggle: Start or Stop Live GPS Sharing
  const handleToggleSharing = async () => {
    if (!myBus) return;

    const nextState = !isSharingLiveGPS;
    setIsSharingLiveGPS(nextState);

    // Save tracking status in backend
    await setBusTrackingStatus(
      myBus.busNumber,
      nextState,
      nextState ? "SHARING_LIVE" : "SHARING_STOPPED"
    );

    // Broadcast tracking status change immediately
    try {
      const channel = new BroadcastChannel("campusbus_realtime");
      channel.postMessage({
        type: "location-update",
        data: {
          busNumber: myBus.busNumber,
          lat: myBus.currentLat,
          lng: myBus.currentLng,
          isTracking: nextState,
          trackingStatus: nextState ? "SHARING_LIVE" : "SHARING_STOPPED",
          speedKmH: nextState ? currentSpeed : 0,
          lastUpdated: new Date().toISOString(),
        },
      });
      channel.close();
    } catch (e) {}

    if (!nextState && watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  // 4. Native Device GPS Watcher (navigator.geolocation.watchPosition)
  useEffect(() => {
    if (!isSharingLiveGPS || trackingMode !== "device_gps" || !myBus) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (!("geolocation" in navigator)) {
      setDeviceGpsError("Browser Geolocation is not supported on this device.");
      return;
    }

    setDeviceGpsError(null);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed } = pos.coords;
        setDeviceGpsAccuracy(Math.round(accuracy));
        const calculatedSpeed = speed ? Math.round(speed * 3.6) : 25;
        setCurrentSpeed(calculatedSpeed);
        publishLocationUpdate(latitude, longitude, calculatedSpeed);
      },
      (err) => {
        console.warn("Device GPS error:", err);
        setDeviceGpsError(err.message || "Failed to acquire device GPS position.");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000,
      }
    );

    watchIdRef.current = watchId;

    return () => {
      navigator.geolocation.clearWatch(watchId);
      watchIdRef.current = null;
    };
  }, [isSharingLiveGPS, trackingMode, myBus?.busNumber]);

  // 5. Simulated Route Driving Engine
  useEffect(() => {
    if (!isSharingLiveGPS || trackingMode !== "simulator" || !myRoute || !myBus) return;

    let stops: any[] = [];
    try {
      stops = JSON.parse(myRoute.stops);
    } catch (e) {
      return;
    }
    if (!stops || stops.length === 0) return;

    const intervalTime = Math.max(1200, 3600 / speedMultiplier);

    const interval = setInterval(async () => {
      const nextIndex = (currentStopIndex + 1) % stops.length;
      setCurrentStopIndex(nextIndex);

      const targetStop = stops[nextIndex];
      const simulatedSpeed = Math.round(22 + Math.random() * 14 * speedMultiplier);
      setCurrentSpeed(simulatedSpeed);

      await publishLocationUpdate(targetStop.lat, targetStop.lng, simulatedSpeed);
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isSharingLiveGPS, trackingMode, myRoute, myBus?.busNumber, currentStopIndex, speedMultiplier]);

  // 6. Steer Angle vibration loop
  useEffect(() => {
    if (!isSharingLiveGPS) return;

    const interval = setInterval(() => {
      setSteeringAngle((prev) => {
        const vibration = (Math.random() - 0.5) * 8;
        let newAngle = prev + vibration;
        if (newAngle > 40) newAngle = 40;
        if (newAngle < -40) newAngle = -40;
        return newAngle;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [isSharingLiveGPS]);

  // Handle Google Maps URL apply
  const handleApplyGoogleMapsLocation = async (lat: number, lng: number, placeName?: string) => {
    await publishLocationUpdate(lat, lng, 0);
  };

  const handleSteerWheel = (direction: "left" | "right") => {
    setSteeringAngle((prev) => {
      const delta = direction === "left" ? -15 : 15;
      const newAngle = prev + delta;
      return Math.min(Math.max(newAngle, -90), 90);
    });
  };

  const handleSOSAlert = async () => {
    if (!myBus) return;
    const title = `EMERGENCY ALERT: ${myBus.busNumber}`;
    const msg = `🚨 Driver ${user.name} of ${myBus.busNumber} has broadcasted an emergency delay alert. Transit delays are expected on this route. Please stand by.`;

    const res = await createNotification(title, msg);
    if (res.success && res.notification) {
      try {
        const channel = new BroadcastChannel("campusbus_realtime");
        channel.postMessage({ type: "notification", data: res.notification });
        channel.close();
      } catch (e) {}
    }
    alert("🚨 Emergency SOS alert broadcasted successfully to all students!");
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col font-sans">
      {/* Header Bar */}
      <header className="glass-panel border-b border-[#D4AF37]/15 px-6 py-4 sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-[#003087] p-2 rounded-xl border border-[#D4AF37]/30 shadow-lg animate-pulse-glow">
            <Compass className="h-6 w-6 text-[#D4AF37] animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              CampusBus{" "}
              <span className="text-xs text-amber-500 px-2 py-0.5 bg-amber-500/10 rounded border border-amber-500/20 font-bold">
                Driver Console
              </span>
            </h1>
            <p className="text-[10px] text-slate-400">Bangladesh University Transit Telemetry</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden md:flex flex-col text-right">
            <span className="text-sm font-semibold text-white">{user.name}</span>
            <span className="text-[10px] text-[#D4AF37]">
              Driver ID: {user.studentId || "D-AUTH"} • {user.busNumber || "Assigned Fleet"}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition-all duration-300"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6">
        {/* ==============================================================================
            1. MASTER GPS SHARING CONTROL BANNER
            ============================================================================== */}
        <div
          className={`glass-panel p-5 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden ${
            isSharingLiveGPS
              ? "border-emerald-500/40 bg-emerald-500/5 shadow-[0_0_25px_rgba(16,185,129,0.12)]"
              : "border-amber-500/30 bg-amber-500/5"
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`p-3.5 rounded-2xl border transition-all ${
                isSharingLiveGPS
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 animate-pulse-glow"
                  : "bg-amber-500/10 border-amber-500/25 text-amber-400"
              }`}
            >
              <Radio className={`h-7 w-7 ${isSharingLiveGPS ? "animate-pulse" : ""}`} />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-white">
                  Fleet GPS Broadcast: {myBus?.busNumber || user.busNumber || "Bus Fleet"}
                </span>
                <span
                  className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${
                    isSharingLiveGPS
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isSharingLiveGPS ? "bg-emerald-400 animate-ping" : "bg-amber-400"
                    }`}
                  />
                  <span>{isSharingLiveGPS ? "BROADCASTING LIVE GPS" : "SHARING STOPPED"}</span>
                </span>
              </div>

              <p className="text-xs text-slate-300">
                {isSharingLiveGPS
                  ? "All students are actively seeing this bus move in real time on their interactive maps."
                  : "Your live GPS sharing is paused. Students currently see your last known pinned location."}
              </p>

              {/* Live Telemetry Stats Bar */}
              {isSharingLiveGPS && (
                <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400 mt-1 flex-wrap">
                  <span className="flex items-center gap-1 text-emerald-400 font-bold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Auto-updating every 3s</span>
                  </span>
                  <span>• Updates transmitted: <b>{totalUpdatesSent}</b></span>
                  {lastBroadcastTime && <span>• Last broadcast: <b>{lastBroadcastTime}</b></span>}
                  <span>• Current Speed: <b>{currentSpeed} km/h</b></span>
                </div>
              )}
            </div>
          </div>

          {/* Master Start / Stop Button */}
          <button
            type="button"
            onClick={handleToggleSharing}
            className={`px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-300 shadow-xl flex items-center justify-center gap-2.5 shrink-0 select-none cursor-pointer active:scale-95 ${
              isSharingLiveGPS
                ? "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-red-500/20 border border-rose-400/30"
                : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/25 border border-emerald-400/40 animate-pulse-glow"
            }`}
          >
            {isSharingLiveGPS ? (
              <>
                <Pause className="h-4 w-4 fill-current" />
                <span>Stop Sharing Live GPS</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Start Sharing Live GPS</span>
              </>
            )}
          </button>
        </div>

        {/* 2-Column Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: GPS Modes, Controls & Simulator (2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* GPS Mode Selector Tabs */}
            <div className="glass-panel p-2 rounded-2xl border border-white/5 flex gap-2">
              <button
                type="button"
                onClick={() => setTrackingMode("simulator")}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  trackingMode === "simulator"
                    ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Gauge className="h-4 w-4 text-[#D4AF37]" />
                <span>Route Driving Simulator</span>
              </button>

              <button
                type="button"
                onClick={() => setTrackingMode("device_gps")}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  trackingMode === "device_gps"
                    ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Smartphone className="h-4 w-4 text-[#D4AF37]" />
                <span>Real Device GPS (Geolocation API)</span>
              </button>
            </div>

            {/* Mode A: Real Device GPS Info */}
            {trackingMode === "device_gps" && (
              <div className="glass-panel p-6 rounded-2xl border border-sky-500/30 bg-sky-500/5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="h-5 w-5 text-sky-400" />
                    <div>
                      <h3 className="font-bold text-white text-sm">Hardware Device GPS Stream</h3>
                      <p className="text-[10px] text-slate-400">
                        Uses navigator.geolocation.watchPosition from your physical smartphone or tablet
                      </p>
                    </div>
                  </div>
                  {deviceGpsAccuracy && (
                    <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                      GPS Accuracy: ±{deviceGpsAccuracy}m
                    </span>
                  )}
                </div>

                {deviceGpsError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>{deviceGpsError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-950/60 p-3.5 rounded-xl border border-white/5 font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-sans">Active Fleet</span>
                    <span className="font-bold text-white">{myBus?.busNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-sans">Driver</span>
                    <span className="font-bold text-white">{user.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-sans">Current Lat</span>
                    <span className="font-bold text-amber-400">{myBus?.currentLat.toFixed(5)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-sans">Current Lng</span>
                    <span className="font-bold text-amber-400">{myBus?.currentLng.toFixed(5)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Mode B: Driving Simulator Controls & Steering Wheel */}
            {trackingMode === "simulator" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Steering Wheel Box */}
                <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center justify-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                      <span>Interactive Steering Wheel</span>
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Vibrates and tilts as simulation drives along your campus route
                    </p>
                  </div>

                  {/* Steering Wheel Graphic */}
                  <div
                    className="w-44 h-44 rounded-full border-8 border-slate-700 bg-slate-950 flex items-center justify-center relative shadow-2xl transition-transform duration-200"
                    style={{ transform: `rotate(${steeringAngle}deg)` }}
                  >
                    <div className="absolute w-2 h-36 bg-slate-700" />
                    <div className="absolute h-2 w-36 bg-slate-700" />
                    <div className="w-14 h-14 rounded-full bg-slate-900 border-4 border-slate-700 flex items-center justify-center shadow-lg">
                      <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center shadow-[0_0_8px_rgba(212,175,55,0.6)]">
                        <Navigation className="h-3 w-3 text-slate-950 rotate-45" />
                      </div>
                    </div>
                  </div>

                  {/* Steer Buttons */}
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleSteerWheel("left")}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-white border border-white/10"
                    >
                      ◀ Steer Left
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSteerWheel("right")}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-white border border-white/10"
                    >
                      Steer Right ▶
                    </button>
                  </div>
                </div>

                {/* Simulator Route Position Status */}
                <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4 justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Navigation className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                      <span>Route Simulator Status</span>
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Step by step automated route navigation
                    </p>
                  </div>

                  <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex flex-col gap-2.5 text-xs font-mono">
                    <div className="flex justify-between items-center font-sans">
                      <span className="text-slate-400">Assigned Line</span>
                      <span className="font-bold text-white">{myRoute?.name || "Campus Route"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-sans">Active Station</span>
                      <span className="text-amber-400 font-bold truncate max-w-[150px]">
                        {(() => {
                          const stops = myRoute?.stops
                            ? typeof myRoute.stops === "string"
                              ? (() => {
                                  try {
                                    return JSON.parse(myRoute.stops);
                                  } catch {
                                    return [];
                                  }
                                })()
                              : myRoute.stops
                            : [];
                          return stops[currentStopIndex]?.name || "University Main Gate";
                        })()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-sans">Live Coordinates</span>
                      <span className="text-white font-bold">
                        {myBus?.currentLat.toFixed(5)}, {myBus?.currentLng.toFixed(5)}
                      </span>
                    </div>
                  </div>

                  {/* Speed Multiplier & Manual Step */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300 font-semibold">Drive Speed:</span>
                      <span className="text-xs font-bold text-amber-400 font-mono">
                        {speedMultiplier}x Speed
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="4"
                      step="1"
                      value={speedMultiplier}
                      onChange={(e) => setSpeedMultiplier(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!myRoute || !myBus) return;
                          try {
                            const stops = typeof myRoute.stops === "string" ? JSON.parse(myRoute.stops) : myRoute.stops;
                            if (Array.isArray(stops) && stops.length > 0) {
                              const nextIdx = (currentStopIndex + 1) % stops.length;
                              setCurrentStopIndex(nextIdx);
                              await publishLocationUpdate(stops[nextIdx].lat, stops[nextIdx].lng, currentSpeed);
                            }
                          } catch {}
                        }}
                        className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-white/10 flex items-center justify-center gap-1.5"
                      >
                        <span>Advance 1 Stop</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCurrentStopIndex(0);
                          if (myRoute) {
                            try {
                              const stops = typeof myRoute.stops === "string" ? JSON.parse(myRoute.stops) : myRoute.stops;
                              if (Array.isArray(stops) && stops.length > 0) {
                                publishLocationUpdate(stops[0].lat, stops[0].lng, 0);
                              }
                            } catch {}
                          }
                        }}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 border border-white/10"
                        title="Reset to Terminus"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Map: Displays all 3 campus buses with current position */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-[#D4AF37]" />
                  <span>Real-Time Fleet Radar (All 3 Campus Buses)</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">
                  Tracking Active
                </span>
              </div>
              <BusMap
                buses={buses}
                selectedBusNumber={myBus?.busNumber}
                routes={routes}
                currentStopIndex={currentStopIndex}
              />
            </div>
          </div>

          {/* Right Column: Google Maps URL Input & Static Preview, OpenStreetMap, and Emergency SOS (1 col) */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            {/* GOOGLE MAPS LOCATION URL & STATIC PREVIEW COMPONENT */}
            <GoogleMapsLocationPreview
              busNumber={myBus?.busNumber || user.busNumber || "Bus 12"}
              currentLat={myBus?.currentLat || 22.8025}
              currentLng={myBus?.currentLng || 90.3522}
              onApplyLocation={handleApplyGoogleMapsLocation}
            />

            {/* OpenStreetMap Verification Card */}
            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#D4AF37]" />
                <h4 className="font-bold text-white text-sm">OpenStreetMap Verification</h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Verify that your published coordinates are publicly viewable on OpenStreetMap without paid APIs.
              </p>
              {myBus && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${myBus.currentLat}&mlon=${myBus.currentLng}#map=16/${myBus.currentLat}/${myBus.currentLng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  🗺️ Verify on OpenStreetMap
                </a>
              )}
            </div>

            {/* Route Emergency SOS Card */}
            <div className="glass-panel p-5 rounded-2xl border border-red-500/20 bg-red-500/5 flex flex-col gap-3 text-center">
              <div className="flex flex-col items-center gap-2">
                <ShieldAlert className="h-9 w-9 text-red-500 animate-pulse" />
                <h4 className="font-bold text-white text-sm">Emergency Broadcast SOS</h4>
                <p className="text-[10px] text-slate-400">
                  Broadcasts an instant alert notification with chime to all students registered to your transit route.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSOSAlert}
                className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg active:scale-95 transition-all"
              >
                ⚠️ TRIGGER EMERGENCY SOS
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
