"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";
import { Stop, BusItem, RouteItem, TILE_LAYERS, getHaversineDistanceKm } from "./map-types";

export function useLeafletEngine(
  routes: RouteItem[],
  buses: BusItem[],
  allStops: Stop[],
  setPickupStop: (s: Stop | null) => void,
  setIsPlannerOpen: (open: boolean) => void
) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const tripHighlightLayerRef = useRef<L.LayerGroup | null>(null);
  const stopsLayerRef = useRef<L.LayerGroup | null>(null);
  const busesLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationLayerRef = useRef<L.LayerGroup | null>(null);

  const [activeTileKey, setActiveTileKey] = useState<keyof typeof TILE_LAYERS>("osm");
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [nearestStop, setNearestStop] = useState<{ stop: Stop; distanceKm: number } | null>(null);

  const isDhakaRoute = routes.some(
    (r) => r.name.toLowerCase().includes("dhaka") || r.stops.toLowerCase().includes("gulistan")
  );
  const defaultCenter: [number, number] = isDhakaRoute ? [23.7388, 90.3965] : [22.701, 90.3535];

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });

    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    const tileConfig = TILE_LAYERS[activeTileKey];
    tileLayerRef.current = L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
      subdomains: tileConfig.subdomains,
      maxZoom: tileConfig.maxZoom,
    }).addTo(map);

    routesLayerRef.current = L.layerGroup().addTo(map);
    tripHighlightLayerRef.current = L.layerGroup().addTo(map);
    stopsLayerRef.current = L.layerGroup().addTo(map);
    busesLayerRef.current = L.layerGroup().addTo(map);
    userLocationLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    const timer = setTimeout(() => map.invalidateSize(), 200);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    tileLayerRef.current.setUrl(TILE_LAYERS[activeTileKey].url);
  }, [activeTileKey]);

  const resetMapView = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const boundsPoints: L.LatLngExpression[] = [];

    routes.forEach((route) => {
      try {
        const stops: Stop[] = JSON.parse(route.stops);
        stops.forEach((s) => boundsPoints.push([s.lat, s.lng]));
      } catch {}
    });

    buses.filter((b) => b.status === "ACTIVE").forEach((b) => boundsPoints.push([b.currentLat, b.currentLng]));
    if (userLocation) boundsPoints.push([userLocation.lat, userLocation.lng]);

    if (boundsPoints.length > 0) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40], maxZoom: 15, animate: true });
    } else {
      map.setView(defaultCenter, 13);
    }
  }, [routes, buses, userLocation]);

  const handleGetCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationError("Geolocation is not supported by your web browser.");
      return;
    }
    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude, accuracy } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude, accuracy });

        const map = mapInstanceRef.current;
        if (map && userLocationLayerRef.current) {
          userLocationLayerRef.current.clearLayers();
          L.circle([latitude, longitude], {
            radius: Math.max(accuracy, 25),
            color: "#38bdf8",
            fillColor: "#0284c7",
            fillOpacity: 0.15,
            weight: 1.5,
          }).addTo(userLocationLayerRef.current);

          const locIcon = L.divIcon({
            className: "user-loc-marker",
            html: `<div class="relative flex items-center justify-center"><div class="absolute -inset-2.5 rounded-full bg-sky-400/35 animate-ping"></div><div class="w-6 h-6 rounded-full bg-sky-500 border-2 border-white shadow-[0_0_15px_rgba(56,189,248,0.9)] flex items-center justify-center text-white"><div class="w-2 h-2 rounded-full bg-white"></div></div></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });
          L.marker([latitude, longitude], { icon: locIcon }).addTo(userLocationLayerRef.current);
          map.flyTo([latitude, longitude], 15, { duration: 1.2 });
        }

        if (allStops.length > 0) {
          let closest: Stop | null = null;
          let minD = Infinity;
          allStops.forEach((s) => {
            const d = getHaversineDistanceKm(latitude, longitude, s.lat, s.lng);
            if (d < minD) { minD = d; closest = s; }
          });
          if (closest) setNearestStop({ stop: closest, distanceKm: minD });
        }
      },
      (err) => {
        setIsLocating(false);
        setLocationError(err.code === 1 ? "Location permission denied." : "Unable to acquire location.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  return {
    mapContainerRef,
    mapInstanceRef,
    routesLayerRef,
    tripHighlightLayerRef,
    stopsLayerRef,
    busesLayerRef,
    activeTileKey,
    setActiveTileKey,
    isLocating,
    locationError,
    setLocationError,
    nearestStop,
    resetMapView,
    handleGetCurrentLocation,
  };
}
