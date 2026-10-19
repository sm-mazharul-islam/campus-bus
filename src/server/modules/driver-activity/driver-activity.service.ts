import { driverActivityRepository, DriverActivityRepository } from "./driver-activity.repository";
import type { DriverActivityDTO, RecordDriverActivityDTO } from "./driver-activity.types";
import { ok, fail, ServiceResult } from "@/server/common";

/**
 * Business Logic Service for Driver Activity & Destination Analytics.
 */
export class DriverActivityService {
  constructor(private repo: DriverActivityRepository = driverActivityRepository) {}

  private mapToDTO(item: any): DriverActivityDTO {
    return {
      id: item.id,
      driverId: item.driverId,
      driverName: item.driverName,
      busNumber: item.busNumber,
      routeName: item.routeName,
      origin: item.origin,
      destination: item.destination,
      hoursDriven: parseFloat(Number(item.hoursDriven).toFixed(2)),
      kilometers: parseFloat(Number(item.kilometers).toFixed(1)),
      status: item.status as any,
      lastActiveAt: item.lastActiveAt,
      createdAt: item.createdAt,
    };
  }

  async getAllActivities(): Promise<ServiceResult<DriverActivityDTO[]>> {
    console.log("⚙️ [Service: DriverActivityService] Fetching all driver activities and destinations...");
    try {
      const records = await this.repo.findAll();
      console.log(`⚙️ [Service: DriverActivityService] Successfully retrieved ${records.length} driver activity logs.`);
      return ok(records.map((r) => this.mapToDTO(r)));
    } catch (err: any) {
      console.error("❌ [Service: DriverActivityService] Error fetching driver activities:", err.message);
      return fail(`Failed to fetch driver activities: ${err.message}`, 500);
    }
  }

  async recordActivity(dto: RecordDriverActivityDTO): Promise<ServiceResult<DriverActivityDTO>> {
    console.log(`⚙️ [Service: DriverActivityService] Recording activity for driver '${dto.driverName}' destination '${dto.destination}'`);
    if (!dto.driverId || !dto.busNumber || !dto.routeName) {
      return fail("driverId, busNumber, and routeName are required", 400);
    }

    try {
      const record = await this.repo.upsertActivity(dto);
      return ok(this.mapToDTO(record));
    } catch (err: any) {
      console.error("❌ [Service: DriverActivityService] Error recording activity:", err.message);
      return fail(`Failed to record driver activity: ${err.message}`, 500);
    }
  }
}

export const driverActivityService = new DriverActivityService();
