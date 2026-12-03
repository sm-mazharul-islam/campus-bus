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
  fill?: boolean;
}

// 100% Free Spherical Haversine Distance Calculator (km)
export function getHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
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
export const TILE_LAYERS = {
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
