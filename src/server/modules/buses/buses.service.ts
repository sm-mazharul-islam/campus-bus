import { busesRepository, BusesRepository } from "./buses.repository";
import type { BusDTO, UpdateBusLocationDTO, SetBusTrackingStatusDTO, CreateBusDTO, UpdateBusDTO } from "./buses.types";
import { ok, fail, ServiceResult } from "@/server/common";
import { withTransaction } from "@/lib/db";

/**
 * Business Logic Service for Bus Fleet & GPS Telemetry.
 */
export class BusesService {
  constructor(private repo: BusesRepository = busesRepository) {}

  private mapToDTO(bus: any): BusDTO {
    return {
      id: bus.id,
      busNumber: bus.busNumber,
      driverId: bus.driverId,
      driverName: bus.driverName,
      capacity: bus.capacity,
      status: bus.status,
      currentLat: bus.currentLat,
      currentLng: bus.currentLng,
      isTracking: Boolean(bus.isTracking),
      trackingStatus: bus.trackingStatus || (bus.isTracking ? "SHARING_LIVE" : "OFFLINE"),
      speedKmH: bus.speedKmH ?? 0,
      heading: bus.heading ?? 0,
      emergencySosActive: Boolean(bus.emergencySosActive),
      emergencyIssue: bus.emergencyIssue || null,
      emergencyReportedAt: bus.emergencyReportedAt ? new Date(bus.emergencyReportedAt).toISOString() : null,
      lastLocationUpdate: bus.updatedAt ? new Date(bus.updatedAt).toISOString() : new Date().toISOString(),
      updatedAt: bus.updatedAt,
    };
  }

  async getAllBuses(): Promise<ServiceResult<BusDTO[]>> {
    console.log("⚙️ [Service: BusesService] Fetching all buses from repository...");
    try {
      const records = await this.repo.findAll();
      console.log(`⚙️ [Service: BusesService] Successfully mapped ${records.length} buses.`);
      return ok(records.map((b) => this.mapToDTO(b)));
    } catch (err: any) {
      console.error("❌ [Service: BusesService] Error in getAllBuses:", err.message);
      return fail(`Failed to fetch buses: ${err.message}`, 500);
    }
  }

  async getBusByNumber(busNumber: string): Promise<ServiceResult<BusDTO>> {
    console.log(`⚙️ [Service: BusesService] Fetching bus by number: ${busNumber}`);
    try {
      const bus = await this.repo.findByBusNumber(busNumber);
      if (!bus) {
        return fail(`Bus ${busNumber} not found`, 404, "NOT_FOUND");
      }
      return ok(this.mapToDTO(bus));
    } catch (err: any) {
      console.error(`❌ [Service: BusesService] Error fetching ${busNumber}:`, err.message);
      return fail(`Error fetching bus ${busNumber}: ${err.message}`, 500);
    }
  }

  async updateLocation(
    dto: UpdateBusLocationDTO,
    requestUser?: { role?: string; busNumber?: string | null }
  ): Promise<ServiceResult<BusDTO>> {
    const { busNumber, lat, lng, speedKmH = 0, trackingStatus = "SHARING_LIVE", heading = 0 } = dto;
    console.log(`⚙️ [Service: BusesService] Validating location update for '${busNumber}' from user role: ${requestUser?.role || "SYSTEM"}`);

    if (!busNumber) {
      return fail("busNumber is required", 400);
    }

    if (requestUser && requestUser.role === "DRIVER" && requestUser.busNumber && requestUser.busNumber !== busNumber) {
      console.warn(`⚠️ [Service: BusesService] Unauthorized: Driver is assigned to ${requestUser.busNumber}, cannot modify ${busNumber}`);
      return fail(`Unauthorized: You are assigned to ${requestUser.busNumber}, not ${busNumber}.`, 403, "FORBIDDEN");
    }

    const now = new Date();
    const isTracking = trackingStatus === "SHARING_LIVE";

    try {
      const updated = await this.repo.updateLocation(busNumber, {
        currentLat: lat,
        currentLng: lng,
        speedKmH,
        heading,
        isTracking,
        trackingStatus,
        lastLocationUpdate: now,
        updatedAt: now,
      });

      return ok(this.mapToDTO(updated));
    } catch (err: any) {
      console.error(`❌ [Service: BusesService] Failed location update for ${busNumber}:`, err.message);
      return fail(`Failed to update bus location: ${err.message}`, 500);
    }
  }

  async setTrackingStatus(
    dto: SetBusTrackingStatusDTO,
    requestUser?: { role?: string; busNumber?: string | null }
  ): Promise<ServiceResult<BusDTO>> {
    const { busNumber, isTracking } = dto;
    const status = dto.status || (isTracking ? "SHARING_LIVE" : "SHARING_STOPPED");
    console.log(`⚙️ [Service: BusesService] Toggling tracking status for '${busNumber}' -> isTracking: ${isTracking}, status: ${status}`);

    if (requestUser && requestUser.role === "DRIVER" && requestUser.busNumber && requestUser.busNumber !== busNumber) {
      return fail(`Unauthorized: You cannot modify tracking status for ${busNumber}.`, 403, "FORBIDDEN");
    }

    const now = new Date();

    try {
      const updated = await this.repo.updateTrackingStatus(busNumber, {
        isTracking,
        trackingStatus: status,
        speedKmH: isTracking ? undefined : 0,
        lastLocationUpdate: now,
        updatedAt: now,
      });

      return ok(this.mapToDTO(updated));
    } catch (err: any) {
      console.error(`❌ [Service: BusesService] Error setting tracking status:`, err.message);
      return fail(`Failed to set tracking status for ${busNumber}: ${err.message}`, 500);
    }
  }

  async createBus(dto: CreateBusDTO): Promise<ServiceResult<BusDTO>> {
    console.log(`⚙️ [Service: BusesService] Creating bus: ${dto.busNumber}`);
    if (!dto.busNumber) {
      return fail("busNumber is required", 400);
    }

    try {
      const isInitialActive = dto.status === "ACTIVE";
      const created = await this.repo.create({
        ...dto,
        isTracking: isInitialActive,
        trackingStatus: isInitialActive ? "SHARING_LIVE" : "OFFLINE",
        speedKmH: 0,
      });

      return ok(this.mapToDTO(created), 201);
    } catch (err: any) {
      return fail(`Failed to create bus: ${err.message}`, 500);
    }
  }

  async updateBus(busNumber: string, dto: UpdateBusDTO): Promise<ServiceResult<BusDTO>> {
    console.log(`⚙️ [Service: BusesService] Updating bus metadata for ${busNumber}`);
    try {
      const updated = await this.repo.update(busNumber, dto);
      return ok(this.mapToDTO(updated));
    } catch (err: any) {
      return fail(`Failed to update bus ${busNumber}: ${err.message}`, 500);
    }
  }

  async assignDriver(busNumber: string, driverId: string | null): Promise<ServiceResult<BusDTO>> {
    console.log(`⚙️ [Service: BusesService] Assigning driver '${driverId || "None"}' to bus '${busNumber}'`);
    try {
      const bus = await this.repo.findByBusNumber(busNumber);
      if (!bus) {
        return fail(`Bus ${busNumber} not found`, 404);
      }

      const updated = await withTransaction(async (client) => {
        if (driverId) {
          // SELECT Operation: Look up the driver user by unique id to verify DRIVER role.
          const driverRes = await client.query(
            `SELECT "id", "name", "role" FROM "User" WHERE "id" = $1 LIMIT 1`,
            [driverId]
          );
          const driver = driverRes.rows[0];
          if (!driver || driver.role !== "DRIVER") {
            throw new Error("INVALID_DRIVER");
          }

          // TABLE UPDATE Operation: Clear any other bus previously assigned to this driver.
          await client.query(
            `UPDATE "Bus" SET "driverId" = NULL, "driverName" = NULL, "updatedAt" = CURRENT_TIMESTAMP WHERE "driverId" = $1`,
            [driver.id]
          );

          // ROW UPDATE Operation: Clear the previous driver's busNumber if the bus had another driver.
          if (bus.driverId && bus.driverId !== driver.id) {
            await client.query(
              `UPDATE "User" SET "busNumber" = NULL WHERE "id" = $1`,
              [bus.driverId]
            );
          }

          // ROW UPDATE Operation: Assign the new busNumber to the driver's User profile.
          await client.query(
            `UPDATE "User" SET "busNumber" = $1 WHERE "id" = $2`,
            [busNumber, driver.id]
          );

          // ROW UPDATE Operation: Link driverId and driverName on the target Bus record.
          const busUpdateRes = await client.query(
            `UPDATE "Bus" SET "driverId" = $2, "driverName" = $3, "updatedAt" = CURRENT_TIMESTAMP WHERE "busNumber" = $1 RETURNING *`,
            [busNumber, driver.id, driver.name]
          );

          console.log(`✅ [Service: BusesService] Successfully assigned driver '${driver.name}' to bus '${busNumber}' in database`);
          return busUpdateRes.rows[0];
        } else {
          if (bus.driverId) {
            // ROW UPDATE Operation: Clear busNumber on the unassigned driver's User row.
            await client.query(
              `UPDATE "User" SET "busNumber" = NULL WHERE "id" = $1`,
              [bus.driverId]
            );
          }

          // ROW UPDATE Operation: Remove driverId and driverName from the target Bus row.
          const busUpdateRes = await client.query(
            `UPDATE "Bus" SET "driverId" = NULL, "driverName" = NULL, "updatedAt" = CURRENT_TIMESTAMP WHERE "busNumber" = $1 RETURNING *`,
            [busNumber]
          );

          console.log(`✅ [Service: BusesService] Successfully unassigned driver from bus '${busNumber}' in database`);
          return busUpdateRes.rows[0];
        }
      });

      return ok(this.mapToDTO(updated));
    } catch (err: any) {
      if (err.message === "INVALID_DRIVER") {
        return fail("Driver not found or user is not a driver", 400);
      }
      console.error(`❌ [Service: BusesService] Error assigning driver:`, err.message);
      return fail(`Failed to assign driver to bus: ${err.message}`, 500);
    }
  }

  async triggerEmergencySos(busNumber: string, issue: string): Promise<ServiceResult<{ bus: BusDTO; notification: any }>> {
    console.log(`🚨 [Service: BusesService] Triggering Emergency SOS for '${busNumber}': ${issue}`);
    try {
      const { updatedBus, notification } = await withTransaction(async (client) => {
        const now = new Date();
        // ROW UPDATE Operation: Flag emergency SOS state and issue details on the bus.
        const busRes = await client.query(
          `
          UPDATE "Bus"
          SET "emergencySosActive"  = true,
              "emergencyIssue"      = $2,
              "emergencyReportedAt" = $3,
              "updatedAt"           = $3
          WHERE "busNumber" = $1
          RETURNING *
          `,
          [busNumber, issue, now]
        );
        if (!busRes.rows[0]) {
          throw new Error(`Bus ${busNumber} not found`);
        }

        // INSERT Operation: Broadcast emergency SOS alert into the Notification table.
        const notifRes = await client.query(
          `
          INSERT INTO "Notification" ("id", "title", "message")
          VALUES (gen_random_uuid()::text, $1, $2)
          RETURNING *
          `,
          [
            `EMERGENCY ALERT: ${busNumber}`,
            `🚨 Emergency Reported on ${busNumber}: ${issue}. Stand by for safety instructions and backup transit.`,
          ]
        );

        return { updatedBus: busRes.rows[0], notification: notifRes.rows[0] };
      });

      console.log(`🚨 [Service: BusesService] Emergency SOS logged in database for ${busNumber}`);
      return ok({ bus: this.mapToDTO(updatedBus), notification });
    } catch (err: any) {
      console.error(`❌ [Service: BusesService] Error triggering SOS:`, err.message);
      return fail(`Failed to trigger emergency SOS: ${err.message}`, 500);
    }
  }

  async withdrawEmergencySos(busNumber: string): Promise<ServiceResult<{ bus: BusDTO; notification: any }>> {
    console.log(`✅ [Service: BusesService] Withdrawing Emergency SOS for '${busNumber}'`);
    try {
      const { updatedBus, notification } = await withTransaction(async (client) => {
        // ROW UPDATE Operation: Clear active SOS flags on the target bus.
        const busRes = await client.query(
          `
          UPDATE "Bus"
          SET "emergencySosActive"  = false,
              "emergencyIssue"      = NULL,
              "emergencyReportedAt" = NULL,
              "updatedAt"           = CURRENT_TIMESTAMP
          WHERE "busNumber" = $1
          RETURNING *
          `,
          [busNumber]
        );
        if (!busRes.rows[0]) {
          throw new Error(`Bus ${busNumber} not found`);
        }

        // INSERT Operation: Record SOS resolution notification.
        const notifRes = await client.query(
          `
          INSERT INTO "Notification" ("id", "title", "message")
          VALUES (gen_random_uuid()::text, $1, $2)
          RETURNING *
          `,
          [
            `RESOLVED: ${busNumber} Emergency Withdrawn`,
            `✅ Transit issue on ${busNumber} has been resolved by the driver. Normal timetable operation has resumed.`,
          ]
        );

        return { updatedBus: busRes.rows[0], notification: notifRes.rows[0] };
      });

      console.log(`✅ [Service: BusesService] Emergency SOS withdrawn from database for ${busNumber}`);
      return ok({ bus: this.mapToDTO(updatedBus), notification });
    } catch (err: any) {
      console.error(`❌ [Service: BusesService] Error withdrawing SOS:`, err.message);
      return fail(`Failed to withdraw emergency SOS: ${err.message}`, 500);
    }
  }

  async deleteBus(busNumber: string): Promise<ServiceResult<{ deleted: boolean }>> {
    console.log(`⚙️ [Service: BusesService] Deleting bus ${busNumber}`);
    try {
      await this.repo.delete(busNumber);
      return ok({ deleted: true });
    } catch (err: any) {
      return fail(`Failed to delete bus ${busNumber}: ${err.message}`, 500);
    }
  }
}

export const busesService = new BusesService();
