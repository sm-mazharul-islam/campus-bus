import L from "leaflet";
import { Stop, BusItem, RouteItem } from "./map-types";

export function renderRoutePolylines(
  routesLayer: L.LayerGroup,
  stopsLayer: L.LayerGroup,
  routes: RouteItem[],
  selectedBusNumber: string | null | undefined,
  activeRouteFilter: string,
  currentStopIndex: number,
  pickupStop: Stop | null,
  destinationStop: Stop | null
) {
  routesLayer.clearLayers();
  stopsLayer.clearLayers();

  routes.forEach((route) => {
    let stops: Stop[] = [];
    try {
      stops = JSON.parse(route.stops);
    } catch {
      return;
    }
    if (!Array.isArray(stops) || stops.length === 0) return;
    if (activeRouteFilter !== "ALL" && route.name !== activeRouteFilter) return;

    const isSelected = selectedBusNumber ? route.busId === selectedBusNumber : true;
    const latLngs: [number, number][] = stops.map((s) => [s.lat, s.lng]);

    // Outer glow
    L.polyline(latLngs, {
      color: isSelected ? "#D4AF37" : "#0284c7",
      weight: isSelected ? 8 : 4,
      opacity: isSelected ? 0.35 : 0.2,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(routesLayer);

    // Core vector
    const polyline = L.polyline(latLngs, {
      color: isSelected ? "#F4D068" : "#38bdf8",
      weight: isSelected ? 4 : 2.5,
      opacity: isSelected ? 0.95 : 0.7,
      dashArray: isSelected ? undefined : "6, 8",
      lineCap: "round",
      lineJoin: "round",
    }).addTo(routesLayer);

    polyline.bindPopup(`
      <div class="custom-leaflet-popup p-1 font-sans">
        <div class="font-bold text-sm text-[#D4AF37]">${route.name}</div>
        <div class="text-[11px] text-slate-300 mt-1 flex flex-col gap-0.5">
          <span>Stops: <b>${stops.length} campus stops</b></span>
          <span>Assigned Bus: <b>${route.busId || "Unassigned"}</b></span>
        </div>
      </div>
    `);

    // Render Stops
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
          ${isPickup ? '<div class="absolute -inset-2 rounded-full bg-emerald-500/35 animate-ping"></div>' : ""}
          ${isDest ? '<div class="absolute -inset-2 rounded-full bg-rose-500/35 animate-ping"></div>' : ""}
          <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all ${badgeBg}">
            ${isPickup ? "A" : isDest ? "B" : idx + 1}
          </div>
        </div>
      `;

      const stopIcon = L.divIcon({ className: "leaflet-stop-icon", html: iconHtml, iconSize: [24, 24], iconAnchor: [12, 12] });
      const marker = L.marker([stop.lat, stop.lng], { icon: stopIcon }).addTo(stopsLayer);

      marker.bindPopup(`
        <div class="custom-leaflet-popup p-2 font-sans min-w-[210px]">
          <div class="flex items-center justify-between border-b border-white/10 pb-1.5">
            <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-800 text-[#D4AF37] uppercase">Stop #${stop.order || idx + 1}</span>
            <span class="text-[10px] font-semibold text-slate-400">${route.name.split(" to ")[0]}</span>
          </div>
          <div class="mt-2 text-white font-bold text-sm">${stop.name}</div>
          <div class="text-[10px] font-mono text-slate-400 mt-1">GPS: ${stop.lat.toFixed(5)}, ${stop.lng.toFixed(5)}</div>
          <div class="mt-3 pt-2 border-t border-white/10 flex gap-1.5">
            <button type="button" data-action="set-pickup" data-stop-name="${stop.name}" class="flex-1 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/40 text-emerald-400 font-bold py-1 px-2 rounded-lg text-[10px] transition-all cursor-pointer">Set as Pickup</button>
            <button type="button" data-action="set-dest" data-stop-name="${stop.name}" class="flex-1 bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-400 font-bold py-1 px-2 rounded-lg text-[10px] transition-all cursor-pointer">Set as Destination</button>
          </div>
        </div>
      `);
    });
  });
}

export function renderBusMarkers(
  busesLayer: L.LayerGroup,
  buses: BusItem[],
  selectedBusNumber: string | null | undefined,
  followBus: boolean,
  map: L.Map | null
) {
  busesLayer.clearLayers();
  const activeBuses = buses.filter((b) => b.status === "ACTIVE");

  activeBuses.forEach((bus) => {
    const isSelected = selectedBusNumber ? bus.busNumber === selectedBusNumber : true;
    const isSharing = bus.isTracking !== false && bus.status === "ACTIVE";

    let colorGradient = "from-[#D4AF37] to-[#F4D068]";
    let pingColor = "bg-amber-400/30";
    let ringColor = "ring-amber-400";

    if (bus.busNumber.includes("07")) {
      colorGradient = "from-[#0284C7] to-[#38BDF8]";
      pingColor = "bg-sky-400/35";
      ringColor = "ring-sky-400";
    } else if (bus.busNumber.includes("99")) {
      colorGradient = "from-[#059669] to-[#34D399]";
      pingColor = "bg-emerald-400/35";
      ringColor = "ring-emerald-400";
    }

    const busIconHtml = `
      <div class="relative flex items-center justify-center group cursor-pointer select-none">
        ${isSharing ? `<div class="absolute -inset-3 rounded-full ${pingColor} animate-ping pointer-events-none"></div>` : ""}
        <div class="relative bg-gradient-to-r ${colorGradient} hover:scale-110 text-slate-950 px-2.5 py-1.5 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.5)] border-2 border-slate-950 flex items-center gap-1.5 font-black text-xs transition-all ${
          isSelected ? `ring-2 ${ringColor} scale-105` : "opacity-90"
        }">
          <svg class="w-4 h-4 fill-slate-950 shrink-0" viewBox="0 0 24 24"><path d="M19 8c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm-3-2c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1zm-6 2c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zM23 15c0 1.7-1.3 3-3 3h-1c-.6 0-1-.4-1-1s.4-1 1-1h1c.6 0 1-1.3 1-1v-2c0-.6-.4-1-1-1h-2c-.6 0-1 .4-1 1v2c0 .6.4 1 1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H17c-.6 0-1-.4-1-1v-2.5c0-1.4-1.1-2.5-2.5-2.5h-5C8.1 11 7 12.1 7 13.5V16c0 .6-.4 1-1 1h.5c.3 0 .5.2.5.5s-.2.5-.5.5H5c-1.7 0-3-1.3-3-3v-7c0-1.7 1.3-3 3-3h15c1.7 0 3 1.3 3 3v7zM5 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm14 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg>
          <span class="tracking-tight font-black">${bus.busNumber}</span>
          ${isSharing ? `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_#10B981] animate-pulse"></span>` : `<span class="w-1.5 h-1.5 rounded-full bg-slate-600"></span>`}
        </div>
      </div>
    `;

    const busIcon = L.divIcon({ className: "leaflet-bus-marker", html: busIconHtml, iconSize: [90, 36], iconAnchor: [45, 18] });
    const busMarker = L.marker([bus.currentLat, bus.currentLng], { icon: busIcon, zIndexOffset: isSelected ? 1000 : 500 }).addTo(busesLayer);

    const googleMapsUrl = `https://www.google.com/maps?q=${bus.currentLat},${bus.currentLng}`;
    busMarker.bindPopup(`
      <div class="custom-leaflet-popup p-3 font-sans min-w-[220px]">
        <div class="flex items-center justify-between border-b border-white/10 pb-2">
          <span class="text-sm font-black text-[#D4AF37] flex items-center gap-1.5">🚌 ${bus.busNumber}</span>
          <span class="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${isSharing ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border border-amber-500/30"}">
            ${isSharing ? "🟢 LIVE GPS" : "⏸️ STOPPED"}
          </span>
        </div>
        <div class="mt-2 text-xs text-slate-300 flex flex-col gap-1.5">
          <div class="flex justify-between"><span class="text-slate-400">Driver:</span><span class="font-bold text-white">${bus.driverName || "Designated Driver"}</span></div>
          <div class="flex justify-between"><span class="text-slate-400">Capacity:</span><span class="font-bold text-white">${bus.capacity || 50} Passengers</span></div>
          <div class="flex justify-between font-mono text-[10px]"><span class="text-slate-400">GPS:</span><span class="text-amber-400 font-bold">${bus.currentLat.toFixed(5)}, ${bus.currentLng.toFixed(5)}</span></div>
          ${bus.speedKmH ? `<div class="flex justify-between font-mono text-[10px]"><span class="text-slate-400">Speed:</span><span class="text-emerald-400 font-bold">${bus.speedKmH} km/h</span></div>` : ""}
        </div>
        <div class="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
          <a href="${googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="text-[10px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 hover:underline">Google Maps ↗</a>
          <span class="text-[9px] text-slate-400 font-mono">${isSharing ? "Broadcasting live" : "Last published stop"}</span>
        </div>
      </div>
    `);

    if (followBus && selectedBusNumber === bus.busNumber && map) {
      map.panTo([bus.currentLat, bus.currentLng], { animate: true, duration: 1 });
    }
  });
}
