import { query, withTransaction } from "@/lib/db";
import type { RecordDriverActivityDTO } from "./driver-activity.types";

/**
 * SQL Data Access Layer for DriverActivity & Trip Logs (PostgreSQL Raw SQL via `pg`).
 */
export class DriverActivityRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: DriverActivityRepository] Querying SELECT * FROM \"DriverActivity\" ORDER BY \"lastActiveAt\" DESC");
    // SELECT Operation: Retrieve all driver trip telemetry logs ordered by latest activity.
    const result = await query(`SELECT * FROM "DriverActivity" ORDER BY "lastActiveAt" DESC`);
    return result.rows;
  }

  async findByDriverId(driverId: string) {
    console.log(`🗄️ [SQL DB: DriverActivityRepository] Querying "DriverActivity" for driver: '${driverId}'`);
    // SELECT Operation: Retrieve trip logs for one specific driverId ordered newest-first.
    const result = await query(
      `SELECT * FROM "DriverActivity" WHERE "driverId" = $1 ORDER BY "lastActiveAt" DESC`,
      [driverId]
    );
    return result.rows;
  }

  async upsertActivity(data: RecordDriverActivityDTO) {
    console.log(
      `🗄️ [SQL DB: DriverActivityRepository] Recording driver trip activity for '${data.driverName}' on '${data.routeName}'`
    );

    return withTransaction(async (client) => {
      // SELECT Operation: Check whether an ACTIVE shift already exists for this driver and bus.
      const existingRes = await client.query(
        `
        SELECT *
        FROM "DriverActivity"
        WHERE "driverId" = $1
          AND "busNumber" = $2
          AND "status" = $3
        LIMIT 1
        `,
        [data.driverId, data.busNumber, "ACTIVE"]
      );

      const active = existingRes.rows[0];
      const now = new Date();

      if (active) {
        // ROW UPDATE Operation: Increment hoursDriven and kilometers on the active trip record.
        const updateRes = await client.query(
          `
          UPDATE "DriverActivity"
          SET "routeName"    = $2,
              "origin"       = $3,
              "destination"  = $4,
              "hoursDriven"  = "hoursDriven" + $5,
              "kilometers"   = "kilometers" + $6,
              "status"       = $7,
              "lastActiveAt" = $8
          WHERE "id" = $1
          RETURNING *
          `,
          [
            active.id,
            data.routeName,
            data.origin || active.origin,
            data.destination || active.destination,
            data.hoursDriven || 0.05,
            data.kilometers || 0.4,
            data.status || "ACTIVE",
            now,
          ]
        );
        return updateRes.rows[0];
      }

      // INSERT Operation: Start a new DriverActivity shift record when no active trip exists.
      const insertRes = await client.query(
        `
        INSERT INTO "DriverActivity" (
          "id", "driverId", "driverName", "busNumber", "routeName",
          "origin", "destination", "hoursDriven", "kilometers", "status", "lastActiveAt"
        )
        VALUES (
          gen_random_uuid()::text, $1, $2, $3, $4,
          $5, $6, $7, $8, $9, $10
        )
        RETURNING *
        `,
        [
          data.driverId,
          data.driverName,
          data.busNumber,
          data.routeName,
          data.origin || "University Campus Gate",
          data.destination || "Kodomtoli Terminal",
          data.hoursDriven || 0.1,
          data.kilometers || 1.2,
          data.status || "ACTIVE",
          now,
        ]
      );
      return insertRes.rows[0];
    });
  }
}

export const driverActivityRepository = new DriverActivityRepository();
