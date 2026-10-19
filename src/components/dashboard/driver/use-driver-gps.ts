"use client";

import { useState, useEffect, useRef } from "react";
import { updateBusLocation, setBusTrackingStatus } from "@/actions/buses";
import { recordDriverActivity } from "@/actions/driver-activity";
import type { BusTrackingData } from "@/lib/buses-mock";

export function useDriverGps(
  user: { name: string; studentId?: string | null; busNumber?: string | null },
  myBus: BusTrackingData | null,
  setMyBus: React.Dispatch<React.SetStateAction<BusTrackingData | null>>,
  myRoute: any | null
) {
  const [isSharingLiveGPS, setIsSharingLiveGPS] = useState(false);
  const [trackingMode, setTrackingMode] = useState<"simulator" | "device_gps">("simulator");
  const [deviceGpsError, setDeviceGpsError] = useState<string | null>(null);
  const [deviceGpsAccuracy, setDeviceGpsAccuracy] = useState<number | null>(null);
  const [currentSpeed, setCurrentSpeed] = useState<number>(24);
  const [totalUpdatesSent, setTotalUpdatesSent] = useState(0);
  const [lastBroadcastTime, setLastBroadcastTime] = useState<string | null>(null);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [steeringAngle, setSteeringAngle] = useState(0);
  const [sessionKilometers, setSessionKilometers] = useState(0);
  const [sessionHours, setSessionHours] = useState(0);
  const watchIdRef = useRef<number | null>(null);
  const updateCounterRef = useRef(0);

  useEffect(() => {
    if (myBus && !isSharingLiveGPS && myBus.isTracking) setIsSharingLiveGPS(true);
  }, [myBus]);

  const publishLocationUpdate = async (lat: number, lng: number, speed: number = 25) => {
    if (!myBus) return;
    const roundedLat = parseFloat(lat.toFixed(5));
    const roundedLng = parseFloat(lng.toFixed(5));
    await updateBusLocation(myBus.busNumber, roundedLat, roundedLng, speed, "SHARING_LIVE");
    setLastBroadcastTime(new Date().toLocaleTimeString());
    setTotalUpdatesSent((p) => p + 1);
    setMyBus((p) => (p ? { ...p, currentLat: roundedLat, currentLng: roundedLng, isTracking: true } : null));

    // Calculate incremental distance and drive hours
    const distDelta = parseFloat(((speed * 3) / 3600).toFixed(3));
    const hoursDelta = parseFloat((3 / 3600).toFixed(4));
    setSessionKilometers((prev) => parseFloat((prev + distDelta).toFixed(2)));
    setSessionHours((prev) => parseFloat((prev + hoursDelta).toFixed(3)));

    // Periodically record activity in database every 4 updates (~12s)
    updateCounterRef.current += 1;
    if (updateCounterRef.current % 4 === 0) {
      try {
        let stops: any[] = [];
        if (myRoute && myRoute.stops) {
          stops = typeof myRoute.stops === "string" ? JSON.parse(myRoute.stops) : myRoute.stops;
        }
        const originName = stops[0]?.name || "University Campus Gate";
        const destName = stops[stops.length - 1]?.name || "Kodomtoli Terminal";
        const activeRoute = myRoute?.name || "University Campus to Kodomtoli Terminal";

        await recordDriverActivity({
          driverId: user.studentId || user.name,
          driverName: user.name,
          busNumber: myBus.busNumber,
          routeName: activeRoute,
          origin: originName,
          destination: destName,
          hoursDriven: parseFloat((hoursDelta * 4).toFixed(3)),
          kilometers: parseFloat((distDelta * 4).toFixed(2)),
          status: "ACTIVE",
        });
      } catch (logErr) {
        console.warn("Could not log driver activity:", logErr);
      }
    }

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
    } catch {}
  };

  const handleToggleSharing = async () => {
    if (!myBus) return;
    const nextState = !isSharingLiveGPS;
    setIsSharingLiveGPS(nextState);
    await setBusTrackingStatus(myBus.busNumber, nextState, nextState ? "SHARING_LIVE" : "SHARING_STOPPED");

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
    } catch {}

    if (!nextState && watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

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
        const calcSpeed = speed ? Math.round(speed * 3.6) : 25;
        setCurrentSpeed(calcSpeed);
        publishLocationUpdate(latitude, longitude, calcSpeed);
      },
      (err) => setDeviceGpsError(err.message || "Failed to acquire device GPS position."),
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
    watchIdRef.current = watchId;
    return () => {
      navigator.geolocation.clearWatch(watchId);
      watchIdRef.current = null;
    };
  }, [isSharingLiveGPS, trackingMode, myBus?.busNumber]);

  useEffect(() => {
    if (!isSharingLiveGPS || trackingMode !== "simulator" || !myRoute || !myBus) return;
    let stops: any[] = [];
    try {
      stops = typeof myRoute.stops === "string" ? JSON.parse(myRoute.stops) : myRoute.stops;
    } catch {
      return;
    }
    if (!Array.isArray(stops) || stops.length === 0) return;

    const intervalTime = Math.max(1200, 3600 / speedMultiplier);
    const interval = setInterval(async () => {
      const nextIndex = (currentStopIndex + 1) % stops.length;
      setCurrentStopIndex(nextIndex);
      const targetStop = stops[nextIndex];
      const simSpeed = Math.round(22 + Math.random() * 14 * speedMultiplier);
      setCurrentSpeed(simSpeed);
      await publishLocationUpdate(targetStop.lat, targetStop.lng, simSpeed);
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isSharingLiveGPS, trackingMode, myRoute, myBus?.busNumber, currentStopIndex, speedMultiplier]);

  useEffect(() => {
    if (!isSharingLiveGPS) return;
    const interval = setInterval(() => {
      setSteeringAngle((prev) => Math.min(Math.max(prev + (Math.random() - 0.5) * 8, -40), 40));
    }, 120);
    return () => clearInterval(interval);
  }, [isSharingLiveGPS]);

  const handleAdvanceStop = async () => {
    if (!myRoute || !myBus) return;
    try {
      const stops = typeof myRoute.stops === "string" ? JSON.parse(myRoute.stops) : myRoute.stops;
      if (Array.isArray(stops) && stops.length > 0) {
        const nextIdx = (currentStopIndex + 1) % stops.length;
        setCurrentStopIndex(nextIdx);
        await publishLocationUpdate(stops[nextIdx].lat, stops[nextIdx].lng, currentSpeed);
      }
    } catch {}
  };

  const handleResetTerminus = () => {
    setCurrentStopIndex(0);
    if (!myRoute) return;
    try {
      const stops = typeof myRoute.stops === "string" ? JSON.parse(myRoute.stops) : myRoute.stops;
      if (Array.isArray(stops) && stops.length > 0) {
        publishLocationUpdate(stops[0].lat, stops[0].lng, 0);
      }
    } catch {}
  };

  let routeStops: any[] = [];
  try {
    routeStops = typeof myRoute?.stops === "string" ? JSON.parse(myRoute.stops) : myRoute?.stops || [];
  } catch {}
  const currentStop = routeStops[currentStopIndex] || null;
  const nextStop = routeStops.length > 0 ? routeStops[(currentStopIndex + 1) % routeStops.length] : null;

  return {
    isSharingLiveGPS,
    trackingMode,
    setTrackingMode,
    deviceGpsError,
    deviceGpsAccuracy,
    currentSpeed,
    totalUpdatesSent,
    lastBroadcastTime,
    currentStopIndex,
    routeStops,
    currentStop,
    nextStop,
    sessionKilometers,
    sessionHours,
    speedMultiplier,
    setSpeedMultiplier,
    steeringAngle,
    setSteeringAngle,
    publishLocationUpdate,
    handleToggleSharing,
    handleAdvanceStop,
    handleResetTerminus,
  };
}
