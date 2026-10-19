"use server";

import { boardingController } from "@/server/modules/boarding";
export type { BoardingRecordDTO as BoardingRecordData } from "@/server/modules/boarding";

/**
 * Server Action: Get all boarding records dynamically from the SQL database.
 */
export async function getBoardingRecords() {
  return boardingController.getAllRecords();
}

/**
 * Server Action: Record a student check-in on a bus.
 */
export async function recordBoarding(studentId: string, busNumber: string) {
  return boardingController.recordBoarding({ studentId, busNumber });
}
