"use server";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "./auth";
import type { BusTrackingData } from "@/lib/buses-mock";
import { mockBuses } from "@/lib/buses-mock";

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
        speedKmH: memoryMatch?.speedKmH ?? (dbBus.status === "ACTIVE" ? 25 : 0),
      };
    });
  } catch (err) {
    console.error("Database getBuses failed, using fallback:", err);
    return mockBuses;
  }
}

export async function updateBusLocation(
  busNumber: string,
  lat: number,
  lng: number,
  speedKmH: number = 0,
  trackingStatus: "SHARING_LIVE" | "SHARING_STOPPED" | "OFFLINE" = "SHARING_LIVE"
) {
  const currentUser = await getCurrentUser();
  if (currentUser && currentUser.role === "DRIVER" && currentUser.busNumber && currentUser.busNumber !== busNumber) {
    return { error: `Unauthorized: You are assigned to ${currentUser.busNumber}, not ${busNumber}.` };
  }

  const memoryBus = mockBuses.find((b) => b.busNumber === busNumber);
  const now = new Date();
  if (memoryBus) {
    memoryBus.currentLat = lat;
    memoryBus.currentLng = lng;
    memoryBus.speedKmH = speedKmH;
    memoryBus.isTracking = trackingStatus === "SHARING_LIVE";
    memoryBus.trackingStatus = trackingStatus;
    memoryBus.lastLocationUpdate = now.toISOString();
    memoryBus.updatedAt = now;
  }

  try {
    const updatedBus = await prisma.bus.update({
      where: { busNumber },
      data: {
        currentLat: lat,
        currentLng: lng,
        updatedAt: now,
      }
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
