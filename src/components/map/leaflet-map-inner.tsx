"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Navigation,
  Crosshair,
  RotateCcw,
  Search,
  MapPin,
  Clock,
  ArrowRight,
  Layers,
  CheckCircle2,
  AlertCircle,
  X,
  Compass,
  Bus,
  Sparkles,
  ArrowLeftRight,
  Loader2,
  ShieldCheck
} from "lucide-react";

export interface Stop {
  name: string;
  lat: number;
  lng: number;
  order: number;
  routeName?: string;
  busId?: string | null;
}

export interface BusItem {
  id?: string;
  busNumber: string;
  currentLat: number;
  currentLng: number;
  status: string;
  driverName?: string | null;
  capacity?: number;
  isTracking?: boolean;
  trackingStatus?: string;
  speedKmH?: number;
  lastLocationUpdate?: string;
  phone?: string | null;
  licensePlate?: string | null;
}

export interface RouteItem {
  id?: string;
  name: string;
  stops: string; // JSON string
  schedules?: string;
  busId: string | null;
}

export interface LeafletMapInnerProps {
  buses: BusItem[];
  selectedBusNumber?: string | null;
  routes: RouteItem[];
  interactive?: boolean;
  onAddStop?: (stop: Omit<Stop, "order">) => void;
  currentStopIndex?: number;
  newStops?: Array<{ name: string; lat: number; lng: number; order?: number }>;
  onApplyBus?: (busNumber: string) => Promise<{ success?: boolean; error?: string }>;
  currentAssignedBus?: string | null;
}

// 100% Free Spherical Haversine Distance Calculator (km)
function getHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in KM
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

// Tile layers complying with Free-First and OpenStreetMap Tile Usage Policy
const TILE_LAYERS = {
  osm: {
    name: "OpenStreetMap Streets",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    subdomains: "abc",
    maxZoom: 19,
  },
  dark: {
    name: "Dark Matter (Free Tile)",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    subdomains: "abcd",
    maxZoom: 19,
  },
  voyager: {
    name: "Voyager (Free Tile)",
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    subdomains: "abcd",
    maxZoom: 19,
  },
};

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
}: LeafletMapInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Dedicated Leaflet Layer Groups for optimal rendering & zero redraw flicker
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const tripHighlightLayerRef = useRef<L.LayerGroup | null>(null);
  const stopsLayerRef = useRef<L.LayerGroup | null>(null);
  const busesLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationLayerRef = useRef<L.LayerGroup | null>(null);
  const newStopsLayerRef = useRef<L.LayerGroup | null>(null);

  // Map Controls State
  const [activeTileKey, setActiveTileKey] = useState<keyof typeof TILE_LAYERS>("osm");
  const [followBus, setFollowBus] = useState<boolean>(false);
  const [activeRouteFilter, setActiveRouteFilter] = useState<string>("ALL");

  // Browser Geolocation API State
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [nearestStop, setNearestStop] = useState<{ stop: Stop; distanceKm: number } | null>(null);

  // Local Search State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);

  // Pickup & Destination Selection State
  const [isPlannerOpen, setIsPlannerOpen] = useState<boolean>(true);
  const [pickupStop, setPickupStop] = useState<Stop | null>(null);
  const [destinationStop, setDestinationStop] = useState<Stop | null>(null);
  const [isApplyingBus, setIsApplyingBus] = useState<boolean>(false);
  const [applyMessage, setApplyMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Flatten and extract all unique campus stops from routes data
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
              list.push({
                ...s,
                routeName: route.name,
                busId: route.busId,
              });
            }
          });
        }
      } catch (e) {}
    });
    return list;
  }, [routes]);

  // Filtered stops for local search
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return allStops
      .filter((s) => s.name.toLowerCase().includes(q) || (s.routeName && s.routeName.toLowerCase().includes(q)))
      .slice(0, 6);
  }, [allStops, searchQuery]);

  // Resolve matching route connecting selected Pickup and Destination
  const matchedTrip = useMemo(() => {
    if (!pickupStop || !destinationStop) return null;
    if (pickupStop.name === destinationStop.name) return null;

    for (const route of routes) {
      try {
        const stops: Stop[] = JSON.parse(route.stops);
        if (!Array.isArray(stops)) continue;

        const pickupIdx = stops.findIndex((s) => s.name.toLowerCase() === pickupStop.name.toLowerCase());
        const destIdx = stops.findIndex((s) => s.name.toLowerCase() === destinationStop.name.toLowerCase());

        // Check if both stops exist on this route and pickup comes before destination (or reverse trip)
        if (pickupIdx !== -1 && destIdx !== -1 && pickupIdx < destIdx) {
          const tripSegment = stops.slice(pickupIdx, destIdx + 1);
          let totalKm = 0;
          for (let i = 0; i < tripSegment.length - 1; i++) {
            totalKm += getHaversineDistanceKm(
              tripSegment[i].lat,
              tripSegment[i].lng,
              tripSegment[i + 1].lat,
              tripSegment[i + 1].lng
            );
          }
          const etaMins = Math.max(Math.round((totalKm / 22) * 60) + (tripSegment.length - 1) * 2, 3);

          return {
            route,
            busNumber: route.busId,
            stops: tripSegment,
            distanceKm: parseFloat(totalKm.toFixed(2)),
            etaMins,
            pickupIdx,
            destIdx,
          };
        }
      } catch (e) {}
    }
    return null;
  }, [pickupStop, destinationStop, routes]);

  // Fix Leaflet Default Icon paths
  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });
  }, []);

  // Determine default map center
  const isDhakaRoute = routes.some(
    (r) => r.name.toLowerCase().includes("dhaka") || r.stops.toLowerCase().includes("gulistan")
  );
  const defaultCenter: [number, number] = isDhakaRoute ? [23.7388, 90.3965] : [22.701, 90.3535];

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    // Custom Zoom controls at bottom-right
    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Initial Tile Layer (OpenStreetMap default complying with usage policy)
    const tileConfig = TILE_LAYERS[activeTileKey];
    const tileLayer = L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
      subdomains: tileConfig.subdomains,
      maxZoom: tileConfig.maxZoom,
    }).addTo(map);

    tileLayerRef.current = tileLayer;

    // Initialize Layer Groups
    routesLayerRef.current = L.layerGroup().addTo(map);
    tripHighlightLayerRef.current = L.layerGroup().addTo(map);
    stopsLayerRef.current = L.layerGroup().addTo(map);
    busesLayerRef.current = L.layerGroup().addTo(map);
    userLocationLayerRef.current = L.layerGroup().addTo(map);
    newStopsLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    // Invalidate size to guarantee perfect tile rendering
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Handle Tile Switching
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const tileConfig = TILE_LAYERS[activeTileKey];
    tileLayerRef.current.setUrl(tileConfig.url);
  }, [activeTileKey]);

  // Handle Event Delegation for Popups (Set as Pickup / Set as Destination)
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const handlePopupClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const pickupBtn = target.closest("[data-action='set-pickup']");
      const destBtn = target.closest("[data-action='set-dest']");

      if (pickupBtn) {
        const stopName = pickupBtn.getAttribute("data-stop-name");
        const found = allStops.find((s) => s.name === stopName);
        if (found) {
          setPickupStop(found);
          setIsPlannerOpen(true);
        }
      } else if (destBtn) {
        const stopName = destBtn.getAttribute("data-stop-name");
        const found = allStops.find((s) => s.name === stopName);
        if (found) {
          setDestinationStop(found);
          setIsPlannerOpen(true);
        }
      }
    };

    container.addEventListener("click", handlePopupClick);
    return () => container.removeEventListener("click", handlePopupClick);
  }, [allStops]);

  // Fit Bounds / Reset View Controller
  const resetMapView = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const boundsPoints: L.LatLngExpression[] = [];

    // Collect all stops
    routes.forEach((route) => {
      if (activeRouteFilter !== "ALL" && route.name !== activeRouteFilter) return;
      try {
        const stops: Stop[] = JSON.parse(route.stops);
        stops.forEach((s) => boundsPoints.push([s.lat, s.lng]));
      } catch (e) {}
    });

    // Collect active buses
    buses
      .filter((b) => b.status === "ACTIVE")
      .forEach((b) => {
        boundsPoints.push([b.currentLat, b.currentLng]);
      });

    // Collect user location if available
    if (userLocation) {
      boundsPoints.push([userLocation.lat, userLocation.lng]);
    }

    if (boundsPoints.length > 0) {
      const bounds = L.latLngBounds(boundsPoints);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15, animate: true });
    } else {
      map.setView(defaultCenter, 13);
    }
  }, [routes, buses, userLocation, activeRouteFilter]);

  // Auto-fit on initial route load
  useEffect(() => {
    const timer = setTimeout(() => {
      resetMapView();
    }, 450);
    return () => clearTimeout(timer);
  }, [routes.length]);

  // Browser Geolocation API Handler with thorough error handling
  const handleGetCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationError("Geolocation is not supported by your web browser.");
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude, accuracy } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude, accuracy });

        const map = mapInstanceRef.current;
        if (map && userLocationLayerRef.current) {
          userLocationLayerRef.current.clearLayers();

          // 1. Accuracy Circle (Translucent blue)
          L.circle([latitude, longitude], {
            radius: Math.max(accuracy, 25),
            color: "#38bdf8",
            fillColor: "#0284c7",
            fillOpacity: 0.15,
            weight: 1.5,
          }).addTo(userLocationLayerRef.current);

          // 2. High-Fidelity Location Pin
          const locIcon = L.divIcon({
            className: "user-loc-marker",
            html: `
              <div class="relative flex items-center justify-center">
                <div class="absolute -inset-2.5 rounded-full bg-sky-400/35 animate-ping"></div>
                <div class="w-6 h-6 rounded-full bg-sky-500 border-2 border-white shadow-[0_0_15px_rgba(56,189,248,0.9)] flex items-center justify-center text-white">
                  <div class="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          const locMarker = L.marker([latitude, longitude], { icon: locIcon }).addTo(
            userLocationLayerRef.current
          );

          locMarker.bindPopup(`
            <div class="custom-leaflet-popup p-2 font-sans min-w-[200px]">
              <div class="flex items-center gap-1.5 text-sky-400 font-bold text-xs">
                <span class="w-2 h-2 rounded-full bg-sky-400 animate-ping"></span>
                Current Location
              </div>
              <div class="text-[10px] text-slate-300 font-mono mt-1">
                Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}
              </div>
              <div class="text-[9px] text-slate-400 mt-0.5">
                Accuracy: &plusmn;${Math.round(accuracy)} meters
              </div>
            </div>
          `);

          // Smoothly fly camera to user location
          map.flyTo([latitude, longitude], 15, { duration: 1.2 });
        }

        // Calculate nearest bus stop to user
        if (allStops.length > 0) {
          let closestStop: Stop | null = null;
          let minDistance = Infinity;

          allStops.forEach((s) => {
            const dist = getHaversineDistanceKm(latitude, longitude, s.lat, s.lng);
            if (dist < minDistance) {
              minDistance = dist;
              closestStop = s;
            }
          });

          if (closestStop) {
            setNearestStop({ stop: closestStop, distanceKm: minDistance });
          }
        }
      },
      (error) => {
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location permission denied. Please enable location access in your browser settings.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Location information is unavailable on your device.");
            break;
          case error.TIMEOUT:
            setLocationError("The request to obtain your current location timed out.");
            break;
          default:
            setLocationError("An error occurred while attempting to access your location.");
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  // Focus and open popup for a specific stop
  const focusStop = (stop: Stop) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([stop.lat, stop.lng], 16, { duration: 1 });
    setSearchQuery("");
    setIsSearchFocused(false);
  };

  // Apply for Bus Pass via existing application workflow
  const handleApplyForTripBus = async (busNumber: string) => {
    if (!onApplyBus) {
      alert(`Selected ${busNumber} for this route!`);
      return;
    }
    setIsApplyingBus(true);
    setApplyMessage(null);
    try {
      const res = await onApplyBus(busNumber);
      if (res.success) {
        setApplyMessage({
          type: "success",
          text: `Successfully registered ${busNumber} as your assigned transit bus!`,
        });
      } else {
        setApplyMessage({
          type: "error",
          text: res.error || "Failed to update assigned bus.",
        });
      }
    } catch (e: any) {
      setApplyMessage({ type: "error", text: e.message || "An unexpected error occurred." });
    } finally {
      setIsApplyingBus(false);
    }
  };

  // Render Predefined Routes (Polylines) & Stop Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !routesLayerRef.current || !stopsLayerRef.current) return;

    routesLayerRef.current.clearLayers();
    stopsLayerRef.current.clearLayers();

    routes.forEach((route) => {
      let stops: Stop[] = [];
      try {
        stops = JSON.parse(route.stops);
      } catch (e) {
        return;
      }
      if (!Array.isArray(stops) || stops.length === 0) return;

      const isFiltered = activeRouteFilter === "ALL" || route.name === activeRouteFilter;
      if (!isFiltered) return;

      const isSelected = selectedBusNumber ? route.busId === selectedBusNumber : true;
      const latLngs: [number, number][] = stops.map((s) => [s.lat, s.lng]);

      // Route Outer Glow Polyline
      L.polyline(latLngs, {
        color: isSelected ? "#D4AF37" : "#0284c7",
        weight: isSelected ? 8 : 4,
        opacity: isSelected ? 0.35 : 0.2,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(routesLayerRef.current!);

      // Core Polyline (Predefined route vector, zero external routing API required)
      const polyline = L.polyline(latLngs, {
        color: isSelected ? "#F4D068" : "#38bdf8",
        weight: isSelected ? 4 : 2.5,
        opacity: isSelected ? 0.95 : 0.7,
        dashArray: isSelected ? undefined : "6, 8",
        lineCap: "round",
        lineJoin: "round",
      }).addTo(routesLayerRef.current!);

      polyline.bindPopup(`
        <div class="custom-leaflet-popup p-1 font-sans">
          <div class="font-bold text-sm text-[#D4AF37]">${route.name}</div>
          <div class="text-[11px] text-slate-300 mt-1 flex flex-col gap-0.5">
            <span>Stops: <b>${stops.length} campus stops</b></span>
            <span>Assigned Bus: <b>${route.busId || "Unassigned"}</b></span>
          </div>
        </div>
      `);

      // Render Stop Markers
      stops.forEach((stop, idx) => {
        const isPickup = pickupStop?.name === stop.name;
        const isDest = destinationStop?.name === stop.name;

        let badgeBg = "bg-slate-800 border-slate-600 text-slate-300";
        if (isPickup) {
          badgeBg = "bg-emerald-500 border-white text-white scale-125 shadow-[0_0_15px_rgba(16,185,129,0.9)] animate-bounce";
        } else if (isDest) {
          badgeBg = "bg-rose-500 border-white text-white scale-125 shadow-[0_0_15px_rgba(244,63,94,0.9)] animate-bounce";
        } else if (isSelected && idx === currentStopIndex) {
          badgeBg = "bg-amber-500 border-amber-200 text-slate-950 scale-115 shadow-[0_0_12px_rgba(245,158,11,0.8)]";
        }

        const iconHtml = `
          <div class="relative flex items-center justify-center">
            ${
              isPickup
                ? '<div class="absolute -inset-2 rounded-full bg-emerald-500/35 animate-ping"></div>'
                : isDest
                ? '<div class="absolute -inset-2 rounded-full bg-rose-500/35 animate-ping"></div>'
                : ""
            }
            <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all ${badgeBg}">
              ${isPickup ? "A" : isDest ? "B" : idx + 1}
            </div>
          </div>
        `;

        const stopIcon = L.divIcon({
          className: "leaflet-stop-icon",
          html: iconHtml,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([stop.lat, stop.lng], { icon: stopIcon }).addTo(stopsLayerRef.current!);

        marker.bindPopup(`
          <div class="custom-leaflet-popup p-2 font-sans min-w-[210px]">
            <div class="flex items-center justify-between border-b border-white/10 pb-1.5">
              <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-800 text-[#D4AF37] uppercase">
                Stop #${stop.order || idx + 1}
              </span>
              <span class="text-[10px] font-semibold text-slate-400">${route.name.split(" to ")[0]}</span>
            </div>
            <div class="mt-2 text-white font-bold text-sm">${stop.name}</div>
            <div class="text-[10px] font-mono text-slate-400 mt-1">
              GPS: ${stop.lat.toFixed(5)}, ${stop.lng.toFixed(5)}
            </div>

            <!-- Action buttons for Pickup & Destination Selection -->
            <div class="mt-3 pt-2 border-t border-white/10 flex gap-1.5">
              <button
                type="button"
                data-action="set-pickup"
                data-stop-name="${stop.name}"
                class="flex-1 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/40 text-emerald-400 font-bold py-1 px-2 rounded-lg text-[10px] transition-all cursor-pointer"
              >
                Set as Pickup
              </button>
              <button
                type="button"
                data-action="set-dest"
                data-stop-name="${stop.name}"
                class="flex-1 bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-400 font-bold py-1 px-2 rounded-lg text-[10px] transition-all cursor-pointer"
              >
                Set as Destination
              </button>
            </div>
          </div>
        `);
      });
    });
  }, [routes, selectedBusNumber, activeRouteFilter, currentStopIndex, pickupStop, destinationStop]);

  // Render Highlighted Polyline for Selected Pickup -> Destination Trip
  useEffect(() => {
    if (!tripHighlightLayerRef.current) return;
    tripHighlightLayerRef.current.clearLayers();

    if (!matchedTrip || matchedTrip.stops.length < 2) return;

    const latLngs: [number, number][] = matchedTrip.stops.map((s) => [s.lat, s.lng]);

    // Outer Neon Glow for matched trip
    L.polyline(latLngs, {
      color: "#10B981",
      weight: 10,
      opacity: 0.45,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(tripHighlightLayerRef.current);

    // Core Highlight Polyline
    L.polyline(latLngs, {
      color: "#34D399",
      weight: 5,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(tripHighlightLayerRef.current);

    // Auto-fit to trip segment
    const map = mapInstanceRef.current;
    if (map) {
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    }
  }, [matchedTrip]);

  // Render Live Moving Buses
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !busesLayerRef.current) return;

    busesLayerRef.current.clearLayers();

    const activeBuses = buses.filter((b) => b.status === "ACTIVE");

    activeBuses.forEach((bus) => {
      const isSelected = selectedBusNumber ? bus.busNumber === selectedBusNumber : true;
      const isFav = selectedBusNumber === bus.busNumber;
      const isSharing = bus.isTracking !== false && bus.status === "ACTIVE";

      // Distinct visual themes for each of the 3 campus buses
      let colorGradient = "from-[#D4AF37] to-[#F4D068]";
      let pingColor = "bg-amber-400/30";
      let badgeColor = "text-amber-400";
      let ringColor = "ring-amber-400";

      if (bus.busNumber.includes("07")) {
        colorGradient = "from-[#0284C7] to-[#38BDF8]";
        pingColor = "bg-sky-400/35";
        badgeColor = "text-sky-300";
        ringColor = "ring-sky-400";
      } else if (bus.busNumber.includes("99")) {
        colorGradient = "from-[#059669] to-[#34D399]";
        pingColor = "bg-emerald-400/35";
        badgeColor = "text-emerald-300";
        ringColor = "ring-emerald-400";
      }

      const busIconHtml = `
        <div class="relative flex items-center justify-center group cursor-pointer select-none">
          ${
            isSharing
              ? `<div class="absolute -inset-3 rounded-full ${pingColor} animate-ping pointer-events-none"></div>`
              : ""
          }
          <div class="relative bg-gradient-to-r ${colorGradient} hover:scale-110 text-slate-950 px-2.5 py-1.5 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.5)] border-2 border-slate-950 flex items-center gap-1.5 font-black text-xs transition-all ${
            isSelected ? `ring-2 ${ringColor} scale-105` : "opacity-90"
          }">
            <svg class="w-4 h-4 fill-slate-950 shrink-0" viewBox="0 0 24 24">
              <path d="M19 8c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm-3-2c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1zm-6 2c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zM23 15c0 1.7-1.3 3-3 3h-1c-.6 0-1-.4-1-1s.4-1 1-1h1c.6 0 1-1.3 1-1v-2c0-.6-.4-1-1-1h-2c-.6 0-1 .4-1 1v2c0 .6.4 1 1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H17c-.6 0-1-.4-1-1v-2.5c0-1.4-1.1-2.5-2.5-2.5h-5C8.1 11 7 12.1 7 13.5V16c0 .6-.4 1-1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H5c-1.7 0-3-1.3-3-3v-7c0-1.7 1.3-3 3-3h15c1.7 0 3 1.3 3 3v7zM5 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm14 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
            </svg>
            <span class="tracking-tight font-black">${bus.busNumber}</span>
            ${
              isSharing
                ? `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_#10B981] animate-pulse"></span>`
                : `<span class="w-1.5 h-1.5 rounded-full bg-slate-600"></span>`
            }
          </div>
        </div>
      `;

      const busIcon = L.divIcon({
        className: "leaflet-bus-marker",
        html: busIconHtml,
        iconSize: [90, 36],
        iconAnchor: [45, 18],
      });

      const busMarker = L.marker([bus.currentLat, bus.currentLng], {
        icon: busIcon,
        zIndexOffset: isSelected ? 1000 : 500,
      }).addTo(busesLayerRef.current!);

      const googleMapsUrl = `https://www.google.com/maps?q=${bus.currentLat},${bus.currentLng}`;

      busMarker.bindPopup(`
        <div class="custom-leaflet-popup p-3 font-sans min-w-[220px]">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <span class="text-sm font-black text-[#D4AF37] flex items-center gap-1.5">
              🚌 ${bus.busNumber}
            </span>
            <span class="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
              isSharing
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
            }">
              ${isSharing ? "🟢 LIVE GPS" : "⏸️ STOPPED"}
            </span>
          </div>
          <div class="mt-2 text-xs text-slate-300 flex flex-col gap-1.5">
            <div class="flex justify-between">
              <span class="text-slate-400">Driver:</span>
              <span class="font-bold text-white">${bus.driverName || "Designated Driver"}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-400">Capacity:</span>
              <span class="font-bold text-white">${bus.capacity || 50} Passengers</span>
            </div>
            <div class="flex justify-between font-mono text-[10px]">
              <span class="text-slate-400">GPS Coordinates:</span>
              <span class="text-amber-400 font-bold">${bus.currentLat.toFixed(5)}, ${bus.currentLng.toFixed(5)}</span>
            </div>
            ${
              bus.speedKmH
                ? `<div class="flex justify-between font-mono text-[10px]">
                    <span class="text-slate-400">Live Speed:</span>
                    <span class="text-emerald-400 font-bold">${bus.speedKmH} km/h</span>
                  </div>`
                : ""
            }
          </div>
          <div class="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <a
              href="${googleMapsUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[10px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 hover:underline"
            >
              Google Maps ↗
            </a>
            <span class="text-[9px] text-slate-400 font-mono">
              ${isSharing ? "Broadcasting live" : "Last published stop"}
            </span>
          </div>
        </div>
      `);

      if (followBus && isFav) {
        map.panTo([bus.currentLat, bus.currentLng], { animate: true, duration: 1 });
      }
    });
  }, [buses, selectedBusNumber, followBus]);

  // Handle Admin Interactive Stop Creation Mode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (!interactive || !onAddStop) return;
      const lat = parseFloat(e.latlng.lat.toFixed(5));
      const lng = parseFloat(e.latlng.lng.toFixed(5));
      const stopNumber = (newStops?.length || 0) + 1;
      const name = `Campus Stop #${stopNumber}`;

      onAddStop({ name, lat, lng });
    };

    map.on("click", handleMapClick);
    return () => {
      map.off("click", handleMapClick);
    };
  }, [interactive, onAddStop, newStops]);

  return (
    <div className="relative w-full h-[520px] md:h-[600px] glass-panel rounded-3xl overflow-hidden gold-border-glow border border-[#D4AF37]/35 flex flex-col shadow-2xl">
      {/* 1. TOP HEADER & INTERACTIVE CONTROLS */}
      <div className="map-cockpit-header p-3 bg-slate-950/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 z-30 transition-colors duration-300">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#003087] p-2 rounded-xl border border-[#D4AF37]/45 shadow-[0_0_12px_rgba(212,175,55,0.25)]">
            <Compass className="h-5 w-5 text-[#D4AF37] animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-sm">
                Campus Transit Map
              </span>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                100% Free • OpenStreetMap
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Zero paid APIs • Native GPS & Predefined Polylines
            </p>
          </div>
        </div>

        {/* LOCAL SEARCH & MAP ACTION BUTTONS */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Local Bus Stop Search Bar */}
          <div className="relative">
            <div className="flex items-center bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1.5 focus-within:border-[#D4AF37] transition-all">
              <Search className="h-3.5 w-3.5 text-slate-400 mr-1.5" />
              <input
                type="text"
                placeholder="Search bus stops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-32 sm:w-44"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-white">
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Local Search Autocomplete Results */}
            {isSearchFocused && searchResults.length > 0 && (
              <div className="absolute right-0 top-full mt-1.5 w-64 bg-slate-950/95 border border-[#D4AF37]/40 rounded-xl shadow-2xl p-1.5 z-50 backdrop-blur-xl flex flex-col gap-1">
                <div className="text-[10px] text-slate-400 font-semibold px-2 py-1 uppercase tracking-wider">
                  Matching Bus Stops ({searchResults.length})
                </div>
                {searchResults.map((stop, i) => (
                  <button
                    key={`${stop.name}-${i}`}
                    onClick={() => focusStop(stop)}
                    className="flex flex-col text-left px-2.5 py-1.5 rounded-lg hover:bg-[#003087]/50 text-xs text-white transition-colors"
                  >
                    <span className="font-bold text-[#D4AF37]">{stop.name}</span>
                    <span className="text-[10px] text-slate-400">{stop.routeName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Current Location Button with Geolocation API */}
          <button
            onClick={handleGetCurrentLocation}
            disabled={isLocating}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs text-sky-400 font-bold transition-all disabled:opacity-50"
            title="Locate my position using browser Geolocation API"
          >
            {isLocating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Crosshair className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">My Location</span>
          </button>

          {/* Reset / Recenter Map View Button */}
          <button
            onClick={resetMapView}
            className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-[#D4AF37] transition-all"
            title="Reset map view to fit campus routes"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* Tile Layer Selector */}
          <select
            value={activeTileKey}
            onChange={(e) => setActiveTileKey(e.target.value as any)}
            className="bg-slate-900 border border-white/15 text-[11px] font-bold text-slate-200 rounded-xl px-2 py-1.5 focus:outline-none focus:border-[#D4AF37]"
            title="Select base map style"
          >
            <option value="osm">OpenStreetMap</option>
            <option value="dark">Dark Matter</option>
            <option value="voyager">Voyager Light</option>
          </select>
        </div>
      </div>

      {/* 2. GEOLOCATION ALERTS & ERROR BANNERS */}
      {locationError && (
        <div className="bg-rose-500/15 border-b border-rose-500/30 px-4 py-2 text-xs text-rose-300 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{locationError}</span>
          </div>
          <button onClick={() => setLocationError(null)} className="text-rose-400 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {nearestStop && (
        <div className="bg-sky-500/15 border-b border-sky-500/30 px-4 py-2 text-xs text-sky-200 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-sky-400 shrink-0" />
            <span>
              Nearest Stop: <strong>{nearestStop.stop.name}</strong> ({nearestStop.distanceKm} km away)
            </span>
          </div>
          <button
            onClick={() => {
              setPickupStop(nearestStop.stop);
              setIsPlannerOpen(true);
            }}
            className="px-2 py-0.5 rounded bg-sky-500/25 hover:bg-sky-500/40 text-[10px] font-bold text-white border border-sky-400/40 transition-all"
          >
            Use as Pickup
          </button>
        </div>
      )}

      {/* 3. LEAFLET MAP CANVAS */}
      <div className="relative flex-1 w-full h-full bg-[#060912]">
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* 4. FLOATING PICKUP & DESTINATION TRIP PLANNER */}
        <div className="absolute top-3 left-3 z-[400] max-w-sm w-[calc(100%-24px)]">
          <div className="glass-panel p-3.5 rounded-2xl border border-[#D4AF37]/35 shadow-2xl backdrop-blur-xl flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                Campus Route & Pass Finder
              </span>
              <button
                onClick={() => setIsPlannerOpen(!isPlannerOpen)}
                className="text-[10px] text-slate-400 hover:text-white underline font-semibold"
              >
                {isPlannerOpen ? "Hide" : "Show"}
              </button>
            </div>

            {isPlannerOpen && (
              <div className="flex flex-col gap-2">
                {/* Pickup Selection */}
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-[10px] font-black shrink-0">
                    A
                  </div>
                  <select
                    value={pickupStop?.name || ""}
                    onChange={(e) => {
                      const found = allStops.find((s) => s.name === e.target.value);
                      setPickupStop(found || null);
                    }}
                    className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select pickup point...</option>
                    {allStops.map((s, idx) => (
                      <option key={`pickup-${s.name}-${idx}`} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Destination Selection */}
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center text-[10px] font-black shrink-0">
                    B
                  </div>
                  <select
                    value={destinationStop?.name || ""}
                    onChange={(e) => {
                      const found = allStops.find((s) => s.name === e.target.value);
                      setDestinationStop(found || null);
                    }}
                    className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="">Select destination point...</option>
                    {allStops.map((s, idx) => (
                      <option key={`dest-${s.name}-${idx}`} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Swap & Clear Actions */}
                {(pickupStop || destinationStop) && (
                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <button
                      onClick={() => {
                        const temp = pickupStop;
                        setPickupStop(destinationStop);
                        setDestinationStop(temp);
                      }}
                      className="text-[#D4AF37] hover:underline flex items-center gap-1 font-semibold"
                    >
                      <ArrowLeftRight className="h-3 w-3" />
                      Swap A & B
                    </button>
                    <button
                      onClick={() => {
                        setPickupStop(null);
                        setDestinationStop(null);
                        setApplyMessage(null);
                        resetMapView();
                      }}
                      className="text-slate-400 hover:text-white flex items-center gap-0.5"
                    >
                      <X className="h-3 w-3" />
                      Clear selection
                    </button>
                  </div>
                )}

                {/* Matched Route Result */}
                {matchedTrip ? (
                  <div className="mt-1 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-white">
                      <span>{matchedTrip.route.name}</span>
                      <span className="text-emerald-400 font-mono">
                        {matchedTrip.distanceKm} km • ~{matchedTrip.etaMins} mins
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-300 flex items-center gap-2">
                      <span>Stops: <b>{matchedTrip.stops.length} stations</b></span>
                      <span>Assigned: <b>{matchedTrip.busNumber || "Any"}</b></span>
                    </div>

                    {/* Integrated Bus Application Action */}
                    {matchedTrip.busNumber && (
                      <div className="mt-1 pt-1 border-t border-emerald-500/20 flex flex-col gap-1">
                        {currentAssignedBus === matchedTrip.busNumber ? (
                          <div className="text-[10px] text-emerald-300 font-bold flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            This is your assigned bus pass!
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isApplyingBus}
                            onClick={() => handleApplyForTripBus(matchedTrip.busNumber!)}
                            className="w-full bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/50 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 shadow"
                          >
                            {isApplyingBus ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Bus className="h-3.5 w-3.5 text-[#D4AF37]" />
                            )}
                            <span>Apply for {matchedTrip.busNumber} Pass</span>
                          </button>
                        )}
                        {applyMessage && (
                          <div
                            className={`text-[10px] font-semibold mt-0.5 ${
                              applyMessage.type === "success" ? "text-emerald-300" : "text-rose-300"
                            }`}
                          >
                            {applyMessage.text}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  pickupStop &&
                  destinationStop && (
                    <div className="mt-1 p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300">
                      ⚠️ No direct single-bus route found between these two stops. Please select stops along the same transit line.
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. MAP FOOTER LEGEND */}
      <div className="map-cockpit-footer p-2.5 bg-slate-950/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 z-20 font-mono transition-colors duration-300">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Pickup (A)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>Destination (B)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
            <span>Campus Stop</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
            <span>My Location</span>
          </div>
        </div>

        <div className="text-slate-500">
          Tiles &copy; OpenStreetMap contributors
        </div>
      </div>

      {/* 6. LEAFLET CSS CUSTOMIZATION */}
      <style jsx global>{`
        .leaflet-container {
          font-family: inherit;
          background: #070a13 !important;
        }
        .leaflet-popup-content-wrapper {
          background: rgba(11, 15, 25, 0.95) !important;
          backdrop-filter: blur(12px) !important;
          border: 1px solid rgba(212, 175, 55, 0.35) !important;
          border-radius: 16px !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6) !important;
          color: #f1f5f9 !important;
          padding: 2px !important;
        }
        .leaflet-popup-tip {
          background: rgba(11, 15, 25, 0.95) !important;
          border: 1px solid rgba(212, 175, 55, 0.35) !important;
        }
        .leaflet-popup-close-button {
          color: #d4af37 !important;
          padding: 6px !important;
        }
        .leaflet-control-zoom a {
          background: rgba(15, 23, 42, 0.9) !important;
          color: #d4af37 !important;
          border: 1px solid rgba(212, 175, 55, 0.25) !important;
          border-radius: 10px !important;
          margin-bottom: 4px !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4) !important;
        }
        .leaflet-control-zoom a:hover {
          background: #003087 !important;
          color: #ffffff !important;
        }
        .leaflet-control-attribution {
          background: rgba(7, 10, 19, 0.8) !important;
          color: #64748b !important;
          font-size: 9px !important;
          border-top-left-radius: 8px !important;
        }
        .leaflet-control-attribution a {
          color: #94a3b8 !important;
        }
      `}</style>
    </div>
  );
}
