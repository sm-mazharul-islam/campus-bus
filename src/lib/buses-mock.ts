// Types and In-Memory Fallback Cache for CampusBus Telemetry

export interface BusTrackingData {
  id: string;
  busNumber: string;
  driverId: string | null;
  driverName: string | null;
  capacity: number;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  currentLat: number;
  currentLng: number;
  updatedAt: Date;
  isTracking?: boolean;
  trackingStatus?: "SHARING_LIVE" | "SHARING_STOPPED" | "OFFLINE";
  lastLocationUpdate?: string;
  speedKmH?: number;
  heading?: number | null;
}

export const mockBuses: BusTrackingData[] = [
  {
    id: "bus-12-id",
    busNumber: "Bus 12",
    driverId: "driver-1-id",
    driverName: "Abul Kalam",
    capacity: 60,
    status: "ACTIVE",
    currentLat: 22.8025,
    currentLng: 90.3522,
    updatedAt: new Date(),
    isTracking: true,
    trackingStatus: "SHARING_LIVE",
    lastLocationUpdate: new Date().toISOString(),
    speedKmH: 28,
  },
  {
    id: "bus-07-id",
    busNumber: "Bus 07",
    driverId: "driver-2-id",
    driverName: "Mofizur Rahman",
    capacity: 55,
    status: "ACTIVE",
    currentLat: 22.7850,
    currentLng: 90.3420,
    updatedAt: new Date(),
    isTracking: true,
    trackingStatus: "SHARING_LIVE",
    lastLocationUpdate: new Date().toISOString(),
    speedKmH: 34,
  },
  {
    id: "bus-99-id",
    busNumber: "Bus 99",
    driverId: "driver-3-id",
    driverName: "Solaiman Khan",
    capacity: 40,
    status: "ACTIVE",
    currentLat: 22.7190,
    currentLng: 90.3620,
    updatedAt: new Date(),
    isTracking: true,
    trackingStatus: "SHARING_LIVE",
    lastLocationUpdate: new Date().toISOString(),
    speedKmH: 26,
  },
  {
    id: "bus-03-id",
    busNumber: "Bus 03",
    driverId: null,
    driverName: null,
    capacity: 50,
    status: "MAINTENANCE",
    currentLat: 22.8100,
    currentLng: 90.3600,
    updatedAt: new Date(),
    isTracking: false,
    trackingStatus: "OFFLINE",
    lastLocationUpdate: new Date().toISOString(),
    speedKmH: 0,
  }
];
