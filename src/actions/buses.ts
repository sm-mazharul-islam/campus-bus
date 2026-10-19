"use server";

import { busesController } from "@/server/modules/buses";
import { getCurrentUser } from "./auth";
import type { BusTrackingData } from "@/lib/buses-mock";

/**
 * Server Action: Get all buses dynamically from the SQL database.
 */
export async function getBuses(): Promise<BusTrackingData[]> {
  const buses = await busesController.getAllBuses();
  return buses as BusTrackingData[];
}

/**
 * Server Action: Get a single bus by busNumber.
 */
export async function getBusByNumber(busNumber: string): Promise<BusTrackingData | null> {
  const bus = await busesController.getBusByNumber(busNumber);
  return bus as BusTrackingData | null;
}

/**
 * Server Action: Update bus GPS coordinates, speed, and telemetry.
 */
export async function updateBusLocation(
  busNumber: string,
  lat: number,
  lng: number,
  speedKmH: number = 0,
  trackingStatus: "SHARING_LIVE" | "SHARING_STOPPED" | "OFFLINE" = "SHARING_LIVE",
  heading: number = 0
) {
  const currentUser = await getCurrentUser();
  return busesController.updateLocation(
    { busNumber, lat, lng, speedKmH, trackingStatus, heading },
    currentUser ? { role: currentUser.role, busNumber: currentUser.busNumber } : undefined
  );
}

/**
 * Server Action: Set bus tracking live status.
 */
export async function setBusTrackingStatus(
  busNumber: string,
  isTracking: boolean,
  status: "SHARING_LIVE" | "SHARING_STOPPED" | "OFFLINE" = isTracking ? "SHARING_LIVE" : "SHARING_STOPPED"
) {
  const currentUser = await getCurrentUser();
  return busesController.setTrackingStatus(
    { busNumber, isTracking, status },
    currentUser ? { role: currentUser.role, busNumber: currentUser.busNumber } : undefined
  );
}

/**
 * Server Action: Create a new fleet bus.
 */
export async function createBus(data: {
  busNumber: string;
  capacity: number;
  status: string;
  driverId?: string | null;
  driverName?: string | null;
}) {
  return busesController.createBus({
    ...data,
    status: data.status as any,
  });
}

/**
 * Server Action: Update bus fleet metadata.
 */
export async function updateBus(
  busNumber: string,
  data: {
    capacity?: number;
    status?: string;
    driverId?: string | null;
    driverName?: string | null;
  }
) {
  return busesController.updateBus(busNumber, {
    ...data,
    status: data.status as any,
  });
}

/**
 * Server Action: Assign or unassign a driver to a bus.
 */
export async function assignDriverToBus(busNumber: string, driverId: string | null) {
  return busesController.assignDriver(busNumber, driverId);
}

/**
 * Server Action: Driver triggers Emergency SOS with custom issue details.
 */
export async function triggerEmergencySos(busNumber: string, issue: string) {
  return busesController.triggerEmergencySos(busNumber, issue);
}

/**
 * Server Action: Driver withdraws active Emergency SOS after delay/issue resolved.
 */
export async function withdrawEmergencySos(busNumber: string) {
  return busesController.withdrawEmergencySos(busNumber);
}

/**
 * Server Action: Delete bus from database.
 */
export async function deleteBus(busNumber: string) {
  return busesController.deleteBus(busNumber);
}
