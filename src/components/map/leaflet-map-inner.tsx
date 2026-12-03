"use client";

import React, { useEffect, useState, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Stop, LeafletMapInnerProps, getHaversineDistanceKm } from "./map-types";
import { useLeafletEngine } from "./use-leaflet-engine";
import { renderRoutePolylines, renderBusMarkers } from "./map-markers-util";
import MapCockpitHeader from "./map-cockpit-header";
import MapLocationBanners from "./map-location-banners";
import MapTripPlanner from "./map-trip-planner";
import MapFooterLegend from "./map-footer-legend";
import MapLeafletStyles from "./map-leaflet-styles";

export default function LeafletMapInner({
  buses,
  selectedBusNumber,
  routes,
  interactive = false,
  onAddStop,
  currentStopIndex = 1,
  newStops = [],
  onApplyBus,
  currentAssignedBus,
  fill = false,
}: LeafletMapInnerProps) {
  const [activeRouteFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState<boolean>(true);
  const [pickupStop, setPickupStop] = useState<Stop | null>(null);
  const [destinationStop, setDestinationStop] = useState<Stop | null>(null);
  const [isApplyingBus, setIsApplyingBus] = useState<boolean>(false);
  const [applyMessage, setApplyMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const allStops = useMemo<Stop[]>(() => {
    const list: Stop[] = [];
    const seen = new Set<string>();
    routes.forEach((route) => {
      try {
        const parsed: Stop[] = JSON.parse(route.stops);
        if (Array.isArray(parsed)) {
          parsed.forEach((s) => {
            const key = `${s.name.toLowerCase()}-${s.lat.toFixed(4)}-${s.lng.toFixed(4)}`;
            if (!seen.has(key)) {
              seen.add(key);
              list.push({ ...s, routeName: route.name, busId: route.busId });
            }
          });
        }
      } catch {}
    });
    return list;
  }, [routes]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return allStops.filter((s) => s.name.toLowerCase().includes(q) || (s.routeName && s.routeName.toLowerCase().includes(q))).slice(0, 6);
  }, [allStops, searchQuery]);

  const matchedTrip = useMemo(() => {
    if (!pickupStop || !destinationStop || pickupStop.name === destinationStop.name) return null;
    for (const route of routes) {
      try {
        const stops: Stop[] = JSON.parse(route.stops);
        if (!Array.isArray(stops)) continue;
        const pIdx = stops.findIndex((s) => s.name.toLowerCase() === pickupStop.name.toLowerCase());
        const dIdx = stops.findIndex((s) => s.name.toLowerCase() === destinationStop.name.toLowerCase());
        if (pIdx !== -1 && dIdx !== -1 && pIdx < dIdx) {
          const tripSegment = stops.slice(pIdx, dIdx + 1);
          let totalKm = 0;
          for (let i = 0; i < tripSegment.length - 1; i++) {
            totalKm += getHaversineDistanceKm(tripSegment[i].lat, tripSegment[i].lng, tripSegment[i + 1].lat, tripSegment[i + 1].lng);
          }
          const etaMins = Math.max(Math.round((totalKm / 22) * 60) + (tripSegment.length - 1) * 2, 3);
          return { route, busNumber: route.busId, stops: tripSegment, distanceKm: parseFloat(totalKm.toFixed(2)), etaMins };
        }
      } catch {}
    }
    return null;
  }, [pickupStop, destinationStop, routes]);

  const engine = useLeafletEngine(routes, buses, allStops, setPickupStop, setIsPlannerOpen);

  useEffect(() => {
    if (!engine.routesLayerRef.current || !engine.stopsLayerRef.current) return;
    renderRoutePolylines(
      engine.routesLayerRef.current,
      engine.stopsLayerRef.current,
      routes,
      selectedBusNumber,
      activeRouteFilter,
      currentStopIndex,
      pickupStop,
      destinationStop
    );
  }, [routes, selectedBusNumber, activeRouteFilter, currentStopIndex, pickupStop, destinationStop]);

  useEffect(() => {
    if (!engine.busesLayerRef.current) return;
    renderBusMarkers(engine.busesLayerRef.current, buses, selectedBusNumber, false, engine.mapInstanceRef.current);
  }, [buses, selectedBusNumber]);

  useEffect(() => {
    if (!engine.tripHighlightLayerRef.current) return;
    engine.tripHighlightLayerRef.current.clearLayers();
    if (!matchedTrip || matchedTrip.stops.length < 2) return;
    const latLngs: [number, number][] = matchedTrip.stops.map((s: Stop) => [s.lat, s.lng]);
    L.polyline(latLngs, { color: "#10B981", weight: 10, opacity: 0.45, lineCap: "round", lineJoin: "round" }).addTo(engine.tripHighlightLayerRef.current);
    L.polyline(latLngs, { color: "#34D399", weight: 5, opacity: 0.95, lineCap: "round", lineJoin: "round" }).addTo(engine.tripHighlightLayerRef.current);
    if (engine.mapInstanceRef.current) {
      engine.mapInstanceRef.current.fitBounds(L.latLngBounds(latLngs), { padding: [50, 50], maxZoom: 16 });
    }
  }, [matchedTrip]);

  useEffect(() => {
    const container = engine.mapContainerRef.current;
    if (!container) return;
    const handlePopupClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const pickupBtn = target.closest("[data-action='set-pickup']");
      const destBtn = target.closest("[data-action='set-dest']");
      if (pickupBtn) {
        const found = allStops.find((s) => s.name === pickupBtn.getAttribute("data-stop-name"));
        if (found) { setPickupStop(found); setIsPlannerOpen(true); }
      } else if (destBtn) {
        const found = allStops.find((s) => s.name === destBtn.getAttribute("data-stop-name"));
        if (found) { setDestinationStop(found); setIsPlannerOpen(true); }
      }
    };
    container.addEventListener("click", handlePopupClick);
    return () => container.removeEventListener("click", handlePopupClick);
  }, [allStops]);

  useEffect(() => {
    const map = engine.mapInstanceRef.current;
    if (!map) return;
    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (!interactive || !onAddStop) return;
      onAddStop({ name: `Campus Stop #${(newStops?.length || 0) + 1}`, lat: parseFloat(e.latlng.lat.toFixed(5)), lng: parseFloat(e.latlng.lng.toFixed(5)) });
    };
    map.on("click", handleMapClick);
    return () => { map.off("click", handleMapClick); };
  }, [interactive, onAddStop, newStops]);

  return (
    <div
      className={`relative w-full glass-panel rounded-3xl overflow-hidden gold-border-glow border border-[#D4AF37]/35 flex flex-col shadow-2xl ${
        fill
          ? "h-[520px] md:h-[600px] xl:h-full xl:min-h-0"
          : "h-[520px] md:h-[600px]"
      }`}
    >
      <MapCockpitHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isSearchFocused={isSearchFocused}
        setIsSearchFocused={setIsSearchFocused}
        searchResults={searchResults}
        onFocusStop={(s) => { engine.mapInstanceRef.current?.flyTo([s.lat, s.lng], 16, { duration: 1 }); setSearchQuery(""); setIsSearchFocused(false); }}
        isLocating={engine.isLocating}
        onGetCurrentLocation={engine.handleGetCurrentLocation}
        onResetMapView={engine.resetMapView}
        activeTileKey={engine.activeTileKey}
        setActiveTileKey={engine.setActiveTileKey}
      />
      <MapLocationBanners
        locationError={engine.locationError}
        setLocationError={engine.setLocationError}
        nearestStop={engine.nearestStop}
        onUseNearestAsPickup={(s) => { setPickupStop(s); setIsPlannerOpen(true); }}
      />
      <div className="relative flex-1 w-full min-h-0 bg-[#060912]">
        <div ref={engine.mapContainerRef} className="w-full h-full" />
        <MapTripPlanner
          isPlannerOpen={isPlannerOpen}
          setIsPlannerOpen={setIsPlannerOpen}
          pickupStop={pickupStop}
          setPickupStop={setPickupStop}
          destinationStop={destinationStop}
          setDestinationStop={setDestinationStop}
          allStops={allStops}
          matchedTrip={matchedTrip}
          currentAssignedBus={currentAssignedBus}
          isApplyingBus={isApplyingBus}
          applyMessage={applyMessage}
          setApplyMessage={setApplyMessage}
          onApplyBus={async (b) => {
            if (!onApplyBus) return;
            setIsApplyingBus(true);
            const res = await onApplyBus(b);
            setApplyMessage(res.success ? { type: "success", text: `Assigned to ${b}!` } : { type: "error", text: res.error || "Failed." });
            setIsApplyingBus(false);
          }}
          onResetMapView={engine.resetMapView}
        />
      </div>
      <MapFooterLegend />
      <MapLeafletStyles />
    </div>
  );
}
