"use client";

import React, { useState, useEffect } from "react";
import LandingNavbar from "./landing/landing-navbar";
import LandingHero from "./landing/landing-hero";
import LandingTelemetry from "./landing/landing-telemetry";
import LandingBusShowcase from "./landing/landing-bus-showcase";
import LandingPersonas from "./landing/landing-personas";
import LandingDelayEstimator from "./landing/landing-delay-estimator";
import LandingTimetableFaq from "./landing/landing-timetable-faq";
import LandingNoticeWeather from "./landing/landing-notice-weather";
import LandingFooter from "./landing/landing-footer";

interface LandingPageProps {
  buses: any[];
  routes: any[];
  user?: any;
}

export default function LandingPage({ buses, routes, user }: LandingPageProps) {
  // Real-time synchronization for all 3 campus buses on the interactive map
  const [liveBuses, setLiveBuses] = useState<any[]>(buses);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync prop updates into local live state
    setLiveBuses(buses);
  }, [buses]);

  useEffect(() => {
    try {
      const channel = new BroadcastChannel("campusbus_realtime");
      channel.onmessage = (event) => {
        if (!event.data) return;
        if (event.data.type === "location-update") {
          const { busNumber, lat, lng, isTracking, trackingStatus, speedKmH } = event.data.data;
          setLiveBuses((prev) =>
            prev.map((b) =>
              b.busNumber === busNumber
                ? {
                    ...b,
                    currentLat: lat,
                    currentLng: lng,
                    isTracking: isTracking !== undefined ? isTracking : b.isTracking,
                    trackingStatus: trackingStatus || b.trackingStatus,
                    speedKmH: speedKmH !== undefined ? speedKmH : b.speedKmH,
                    lastLocationUpdate: new Date().toISOString(),
                  }
                : b
            )
          );
        }
      };
      return () => channel.close();
    } catch (e) {
      console.warn("LandingPage BroadcastChannel error:", e);
    }
  }, []);

  return (
    <div className="landing-root min-h-screen flex flex-col font-sans relative overflow-x-hidden transition-colors duration-300">
      <LandingNavbar user={user} />
      <LandingHero />
      <LandingTelemetry liveBuses={liveBuses} routes={routes} />
      <LandingBusShowcase />
      <LandingPersonas />
      <LandingDelayEstimator />
      <LandingTimetableFaq />
      <LandingNoticeWeather />
      <LandingFooter />
    </div>
  );
}
