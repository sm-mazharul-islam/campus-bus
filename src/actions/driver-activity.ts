"use server";

import { driverActivityController } from "@/server/modules/driver-activity";
import type { RecordDriverActivityDTO } from "@/server/modules/driver-activity";
export type { DriverActivityDTO as DriverActivityData } from "@/server/modules/driver-activity";

/**
 * Server Action: Get all driver trip activities, regular destinations, hours driven, and kilometers.
 */
export async function getDriverActivities() {
  try {
    return await driverActivityController.getAllActivities();
  } catch (err: any) {
    console.error("Error in getDriverActivities server action:", err);
    return [];
  }
}

/**
 * Server Action: Record real-time driver trip progress, speed, and active coordinates.
 */
export async function recordDriverActivity(data: RecordDriverActivityDTO) {
  return driverActivityController.recordActivity(data);
}
