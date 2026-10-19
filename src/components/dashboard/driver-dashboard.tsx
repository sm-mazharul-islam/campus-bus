"use client";

import React, { useState, useEffect } from "react";
import { Gauge, Smartphone, Layers } from "lucide-react";
import { getBuses, triggerEmergencySos, withdrawEmergencySos } from "@/actions/buses";
import type { BusTrackingData } from "@/lib/buses-mock";
import { getRoutes } from "@/actions/routes";
import { createNotification } from "@/actions/notifications";
import { signOut } from "next-auth/react";
import BusMap from "../map/bus-map";
import GoogleMapsLocationPreview from "./google-maps-location-preview";
import DriverHeader from "./driver/driver-header";
import DriverMasterGpsBanner from "./driver/driver-master-gps-banner";
import DriverDeviceGpsPanel from "./driver/driver-device-gps-panel";
import DriverSteeringWheel from "./driver/driver-steering-wheel";
import DriverSosPanel from "./driver/driver-sos-panel";
import { useDriverGps } from "./driver/use-driver-gps";

interface DriverDashboardProps {
  user: {
    name: string;
    studentId?: string | null;
    busNumber?: string | null;
  };
}

export default function DriverDashboard({ user }: DriverDashboardProps) {
  const [buses, setBuses] = useState<BusTrackingData[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [myBus, setMyBus] = useState<BusTrackingData | null>(null);
  const [myRoute, setMyRoute] = useState<any | null>(null);

  const gps = useDriverGps(user, myBus, setMyBus, myRoute);

  useEffect(() => {
    async function fetchData() {
      const busData = await getBuses();
      setBuses(busData);
      const matched = busData.find((b) => b.busNumber === user.busNumber);
      if (matched) setMyBus(matched);

      const routeData = await getRoutes();
      setRoutes(routeData);
      setMyRoute(routeData.find((r: any) => r.busId === user.busNumber) || null);
    }
    fetchData();

    const interval = setInterval(async () => {
      try {
        const busData = await getBuses();
        setBuses(busData);
        const matched = busData.find((b) => b.busNumber === user.busNumber);
        if (matched) setMyBus((p) => (p ? { ...p, ...matched } : matched));
      } catch {}
    }, 3000);
    return () => clearInterval(interval);
  }, [user.busNumber]);

  const handleSOSAlert = async (issueText: string) => {
    if (!myBus) return;
    const res = await triggerEmergencySos(myBus.busNumber, issueText);
    if ("error" in res && res.error) {
      alert(`Error triggering SOS: ${res.error}`);
      return;
    }
    if ("bus" in res && res.bus) {
      setMyBus((p) => (p ? { ...p, ...res.bus } : res.bus));
      try {
        const ch = new BroadcastChannel("campusbus_realtime");
        if (res.notification) {
          ch.postMessage({ type: "notification", data: res.notification });
        }
        ch.close();
      } catch {}
      alert(`🚨 Emergency SOS logged in database and broadcasted: ${issueText}`);
    }
  };

  const handleWithdrawSOS = async () => {
    if (!myBus) return;
    const res = await withdrawEmergencySos(myBus.busNumber);
    if ("error" in res && res.error) {
      alert(`Error withdrawing SOS: ${res.error}`);
      return;
    }
    if ("bus" in res && res.bus) {
      setMyBus((p) => (p ? { ...p, ...res.bus } : res.bus));
      try {
        const ch = new BroadcastChannel("campusbus_realtime");
        if (res.notification) {
          ch.postMessage({ type: "notification", data: res.notification });
        }
        ch.close();
      } catch {}
      alert("✅ Emergency SOS successfully withdrawn in database! Normal route operation resumed.");
    }
  };

  const activeBusNum = myBus?.busNumber || user.busNumber || "Bus 12";

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col font-sans">
      <DriverHeader user={user} onLogout={() => signOut({ callbackUrl: "/login" })} />

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6">
        <DriverMasterGpsBanner
          busNumber={activeBusNum}
          isSharingLiveGPS={gps.isSharingLiveGPS}
          totalUpdatesSent={gps.totalUpdatesSent}
          lastBroadcastTime={gps.lastBroadcastTime}
          currentSpeed={gps.currentSpeed}
          assignedRouteName={myRoute?.name}
          activeStationName={gps.currentStop?.name}
          activeStationCoords={gps.currentStop ? { lat: gps.currentStop.lat, lng: gps.currentStop.lng } : null}
          sessionKilometers={gps.sessionKilometers}
          sessionHours={gps.sessionHours}
          onToggleSharing={gps.handleToggleSharing}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="glass-panel p-2 rounded-2xl border border-white/5 flex gap-2">
              <button
                type="button"
                onClick={() => gps.setTrackingMode("simulator")}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  gps.trackingMode === "simulator" ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-md" : "text-slate-400 hover:text-white"
                }`}
              >
                <Gauge className="h-4 w-4 text-[#D4AF37]" />
                <span>Route Driving Simulator</span>
              </button>

              <button
                type="button"
                onClick={() => gps.setTrackingMode("device_gps")}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  gps.trackingMode === "device_gps" ? "bg-[#003087] text-white border border-[#D4AF37]/35 shadow-md" : "text-slate-400 hover:text-white"
                }`}
              >
                <Smartphone className="h-4 w-4 text-[#D4AF37]" />
                <span>Real Device GPS (Geolocation API)</span>
              </button>
            </div>

            {gps.trackingMode === "device_gps" && (
              <DriverDeviceGpsPanel
                busNumber={activeBusNum}
                driverName={user.name}
                currentLat={myBus?.currentLat || 22.8025}
                currentLng={myBus?.currentLng || 90.3522}
                deviceGpsAccuracy={gps.deviceGpsAccuracy}
                deviceGpsError={gps.deviceGpsError}
              />
            )}

            {gps.trackingMode === "simulator" && (
              <DriverSteeringWheel
                steeringAngle={gps.steeringAngle}
                onSteer={(dir) => gps.setSteeringAngle((p: number) => Math.min(Math.max(p + (dir === "left" ? -15 : 15), -90), 90))}
                myRoute={myRoute}
                myBus={myBus}
                currentStopIndex={gps.currentStopIndex}
                speedMultiplier={gps.speedMultiplier}
                setSpeedMultiplier={gps.setSpeedMultiplier}
                onAdvanceStop={gps.handleAdvanceStop}
                onResetTerminus={gps.handleResetTerminus}
                currentSpeed={gps.currentSpeed}
              />
            )}

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-[#D4AF37]" />
                  <span>Real-Time Fleet Radar (All 3 Campus Buses)</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">Tracking Active</span>
              </div>
              <BusMap buses={buses} selectedBusNumber={myBus?.busNumber} routes={routes} currentStopIndex={gps.currentStopIndex} />
            </div>
          </div>

          <div className="lg:col-span-1 flex flex-col gap-6">
            <GoogleMapsLocationPreview
              busNumber={activeBusNum}
              currentLat={myBus?.currentLat || 22.8025}
              currentLng={myBus?.currentLng || 90.3522}
              onApplyLocation={async (lat, lng) => gps.publishLocationUpdate(lat, lng, 0)}
            />
            <DriverSosPanel myBus={myBus} onSOSAlert={handleSOSAlert} onWithdrawSOS={handleWithdrawSOS} />
          </div>
        </div>
      </div>
    </div>
  );
}
