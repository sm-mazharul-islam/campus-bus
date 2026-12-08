import { query } from "@/lib/db";
import type { CreateBusDTO, UpdateBusDTO } from "./buses.types";

/**
 * SQL Data Access Layer for Bus Fleet & Telemetry (PostgreSQL Raw SQL via `pg`).
 */
export class BusesRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: BusesRepository] Querying SELECT * FROM \"Bus\" ORDER BY \"busNumber\" ASC");
    // SELECT Operation: Retrieve all fleet buses sorted alphabetically by busNumber.
    const result = await query(`SELECT * FROM "Bus" ORDER BY "busNumber" ASC`);
    return result.rows;
  }

  async findByBusNumber(busNumber: string) {
    console.log(`🗄️ [SQL DB: BusesRepository] Querying SELECT * FROM "Bus" WHERE "busNumber" = $1`);
    // SELECT Operation: Retrieve a single bus record by its unique busNumber.
    const result = await query(
      `SELECT * FROM "Bus" WHERE "busNumber" = $1 LIMIT 1`,
      [busNumber]
    );
    return result.rows[0] ?? null;
  }

  async findById(id: string) {
    console.log(`🗄️ [SQL DB: BusesRepository] Querying SELECT * FROM "Bus" WHERE "id" = $1`);
    // SELECT Operation: Retrieve a single bus record by its unique UUID id.
    const result = await query(
      `SELECT * FROM "Bus" WHERE "id" = $1 LIMIT 1`,
      [id]
    );
    return result.rows[0] ?? null;
  }

  async updateLocation(
    busNumber: string,
    data: {
      currentLat: number;
      currentLng: number;
      speedKmH: number;
      heading: number;
      isTracking: boolean;
      trackingStatus: string;
      lastLocationUpdate: Date;
      updatedAt: Date;
    }
  ) {
    console.log(
      `🗄️ [SQL DB: BusesRepository] Updating Bus '${busNumber}' GPS -> Lat: ${data.currentLat}, Lng: ${data.currentLng}, Speed: ${data.speedKmH}km/h, Tracking: ${data.trackingStatus}`
    );
    // ROW UPDATE Operation: Updates GPS coordinates, speed, heading, and tracking status for one bus.
    const result = await query(
      `
      UPDATE "Bus"
      SET "currentLat"         = $2,
          "currentLng"         = $3,
          "speedKmH"           = $4,
          "heading"            = $5,
          "isTracking"         = $6,
          "trackingStatus"     = $7,
          "lastLocationUpdate" = $8,
          "updatedAt"          = $9
      WHERE "busNumber" = $1
      RETURNING *
      `,
      [
        busNumber,
        data.currentLat,
        data.currentLng,
        data.speedKmH,
        data.heading,
        data.isTracking,
        data.trackingStatus,
        data.lastLocationUpdate,
        data.updatedAt,
      ]
    );

    if (!result.rows[0]) {
      throw new Error(`Bus '${busNumber}' not found`);
    }
    return result.rows[0];
  }

  async updateTrackingStatus(
    busNumber: string,
    data: {
      isTracking: boolean;
      trackingStatus: string;
      speedKmH?: number;
      lastLocationUpdate: Date;
      updatedAt: Date;
    }
  ) {
    console.log(
      `🗄️ [SQL DB: BusesRepository] Updating Bus '${busNumber}' status -> isTracking: ${data.isTracking}, Status: ${data.trackingStatus}`
    );
    // ROW UPDATE Operation: Updates live tracking flags (and optionally speedKmH) for one bus.
    const result = await query(
      `
      UPDATE "Bus"
      SET "isTracking"         = $2,
          "trackingStatus"     = $3,
          "speedKmH"           = COALESCE($4, "speedKmH"),
          "lastLocationUpdate" = $5,
          "updatedAt"          = $6
      WHERE "busNumber" = $1
      RETURNING *
      `,
      [
        busNumber,
        data.isTracking,
        data.trackingStatus,
        data.speedKmH ?? null,
        data.lastLocationUpdate,
        data.updatedAt,
      ]
    );

    if (!result.rows[0]) {
      throw new Error(`Bus '${busNumber}' not found`);
    }
    return result.rows[0];
  }

  async create(data: CreateBusDTO & { isTracking: boolean; trackingStatus: string; speedKmH: number }) {
    console.log(`🗄️ [SQL DB: BusesRepository] Inserting new Bus '${data.busNumber}' into PostgreSQL`);
    // INSERT Operation: Registers a new bus in the "Bus" table and returns the inserted row.
    const result = await query(
      `
      INSERT INTO "Bus" (
        "id", "busNumber", "capacity", "status", "driverId",
        "driverName", "isTracking", "trackingStatus", "speedKmH", "updatedAt"
      )
      VALUES (
        gen_random_uuid()::text, $1, $2, $3, $4,
        $5, $6, $7, $8, CURRENT_TIMESTAMP
      )
      RETURNING *
      `,
      [
        data.busNumber,
        data.capacity ?? 50,
        data.status ?? "ACTIVE",
        data.driverId ?? null,
        data.driverName ?? null,
        data.isTracking,
        data.trackingStatus,
        data.speedKmH,
      ]
    );

    return result.rows[0];
  }

  async update(busNumber: string, data: UpdateBusDTO) {
    console.log(`🗄️ [SQL DB: BusesRepository] Updating metadata for Bus '${busNumber}'`);

    const setClauses: string[] = [];
    const values: unknown[] = [busNumber];

    if (data.capacity !== undefined) {
      values.push(data.capacity);
      setClauses.push(`"capacity" = $${values.length}`);
    }
    if (data.status !== undefined) {
      values.push(data.status);
      setClauses.push(`"status" = $${values.length}`);
    }
    if (data.driverId !== undefined) {
      values.push(data.driverId);
      setClauses.push(`"driverId" = $${values.length}`);
    }
    if (data.driverName !== undefined) {
      values.push(data.driverName);
      setClauses.push(`"driverName" = $${values.length}`);
    }

    setClauses.push(`"updatedAt" = CURRENT_TIMESTAMP`);

    // ROW UPDATE Operation: Updates only the supplied metadata fields for a specific busNumber.
    const result = await query(
      `
      UPDATE "Bus"
      SET ${setClauses.join(", ")}
      WHERE "busNumber" = $1
      RETURNING *
      `,
      values
    );

    if (!result.rows[0]) {
      throw new Error(`Bus '${busNumber}' not found`);
    }
    return result.rows[0];
  }

  async delete(busNumber: string) {
    console.log(`🗄️ [SQL DB: BusesRepository] Deleting Bus '${busNumber}'`);
    // DELETE Operation: Deletes the targeted bus record by its unique busNumber.
    const result = await query(
      `DELETE FROM "Bus" WHERE "busNumber" = $1 RETURNING *`,
      [busNumber]
    );

    if (!result.rows[0]) {
      throw new Error(`Bus '${busNumber}' not found`);
    }
    return result.rows[0];
  }
}

export const busesRepository = new BusesRepository();
