"use server";

import { prisma } from "@/lib/db";

import { getCurrentUser } from "./auth";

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
  heading?: number;
}

const mockBuses: BusTrackingData[] = [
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

export async function getBuses(): Promise<BusTrackingData[]> {
  try {
    const dbBuses = await prisma.bus.findMany({
      orderBy: { busNumber: "asc" }
    });
    // Merge database records with tracking status metadata
    return dbBuses.map((dbBus) => {
      const memoryMatch = mockBuses.find((m) => m.busNumber === dbBus.busNumber);
      return {
        ...dbBus,
        status: dbBus.status as any,
        isTracking: memoryMatch?.isTracking ?? (dbBus.status === "ACTIVE"),
        trackingStatus: memoryMatch?.trackingStatus ?? (dbBus.status === "ACTIVE" ? "SHARING_LIVE" : "OFFLINE"),
        lastLocationUpdate: memoryMatch?.lastLocationUpdate ?? dbBus.updatedAt.toISOString(),
        speedKmH: memoryMatch?.speedKmH ?? 0,
      };
    });
  } catch (err) {
    return mockBuses;
  }
}

export async function getActiveBuses(): Promise<BusTrackingData[]> {
  const all = await getBuses();
  return all.filter((b) => b.status === "ACTIVE");
}

export async function updateBusLocation(
  busNumber: string,
  lat: number,
  lng: number,
  trackingStatus: "SHARING_LIVE" | "SHARING_STOPPED" | "OFFLINE" = "SHARING_LIVE",
  speedKmH: number = 25
) {
  // Role-based security verification
  const currentUser = await getCurrentUser();
  if (currentUser && currentUser.role === "DRIVER" && currentUser.busNumber && currentUser.busNumber !== busNumber) {
    return { error: `Unauthorized: You are assigned to ${currentUser.busNumber} and cannot update ${busNumber}.` };
  }

  // Update in-memory cache immediately
  const memoryBus = mockBuses.find((b) => b.busNumber === busNumber);
  const now = new Date();
  if (memoryBus) {
    memoryBus.currentLat = lat;
    memoryBus.currentLng = lng;
    memoryBus.trackingStatus = trackingStatus;
    memoryBus.isTracking = trackingStatus === "SHARING_LIVE";
    memoryBus.lastLocationUpdate = now.toISOString();
    memoryBus.speedKmH = speedKmH;
    memoryBus.updatedAt = now;
  }

  try {
    const updatedBus = await prisma.bus.update({
      where: { busNumber },
      data: { currentLat: lat, currentLng: lng }
    });

    return {
      success: true,
      bus: {
        ...updatedBus,
        isTracking: trackingStatus === "SHARING_LIVE",
        trackingStatus,
        lastLocationUpdate: now.toISOString(),
        speedKmH,
      }
    };
  } catch (error: any) {
    // If DB is offline, return the updated memory cache
    return {
      success: true,
      bus: memoryBus || {
        busNumber,
        currentLat: lat,
        currentLng: lng,
        isTracking: trackingStatus === "SHARING_LIVE",
        trackingStatus,
        lastLocationUpdate: now.toISOString(),
        speedKmH,
      }
    };
  }
}

export async function setBusTrackingStatus(
  busNumber: string,
  isTracking: boolean,
  status: "SHARING_LIVE" | "SHARING_STOPPED" | "OFFLINE" = isTracking ? "SHARING_LIVE" : "SHARING_STOPPED"
) {
  const currentUser = await getCurrentUser();
  if (currentUser && currentUser.role === "DRIVER" && currentUser.busNumber && currentUser.busNumber !== busNumber) {
    return { error: `Unauthorized: You cannot change tracking status for ${busNumber}.` };
  }

  const memoryBus = mockBuses.find((b) => b.busNumber === busNumber);
  const now = new Date();
  if (memoryBus) {
    memoryBus.isTracking = isTracking;
    memoryBus.trackingStatus = status;
    memoryBus.lastLocationUpdate = now.toISOString();
    memoryBus.updatedAt = now;
    if (!isTracking) memoryBus.speedKmH = 0;
  }

  return { success: true, isTracking, trackingStatus: status };
}

export async function createBus(data: { busNumber: string; capacity: number; status: string }) {
  try {
    const bus = await prisma.bus.create({ data });
    return { success: true, bus };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function updateBus(busNumber: string, data: { capacity?: number; status?: string; driverId?: string | null; driverName?: string | null }) {
  try {
    const bus = await prisma.bus.update({
      where: { busNumber },
      data
    });
    return { success: true, bus };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function deleteBus(busNumber: string) {
  try {
    await prisma.bus.delete({ where: { busNumber } });
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
