import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Shared runner executing all 10 PostgreSQL operations directly against the live
 * Neon DB connection pool (`DATABASE_URL`). Every mutation is idempotent and
 * strictly scoped to temporary SQLOP test/snapshot rows so existing tables,
 * running server state, and live production records are never harmed.
 */
async function executeSqlOperations() {
  const client = await pool.connect();

  try {
    // === 1. CREATE TABLE ===
    await client.query(`
      CREATE TABLE IF NOT EXISTS "FleetAnalyticsSnapshot" (
          "id"              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
          "snapshotLabel"   VARCHAR(100) NOT NULL UNIQUE,
          "busNumber"       VARCHAR(50)  NOT NULL,
          "totalBoardings"  INTEGER      NOT NULL DEFAULT 0,
          "totalTrips"      INTEGER      NOT NULL DEFAULT 0,
          "totalKilometers" DOUBLE PRECISION NOT NULL DEFAULT 0,
          "averageHours"    DOUBLE PRECISION NOT NULL DEFAULT 0,
          "generatedAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "chk_fleet_snapshot_counts"
              CHECK ("totalBoardings" >= 0 AND "totalTrips" >= 0)
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_fleet_snapshot_generated"
          ON "FleetAnalyticsSnapshot" ("generatedAt" DESC);
    `);

    // === 2. INSERT ===
    const insertUserRes = await client.query(`
      INSERT INTO "User" (
          "id", "email", "password", "name", "role",
          "studentId", "department", "phone", "busNumber"
      )
      VALUES (
          'e0000000-0000-0000-0000-000000000001',
          'sqlop.temp@campusbus.local',
          'sqlop-demo-not-for-login',
          'SQLOP Temp Driver',
          'DRIVER',
          'SQLOP-D-001',
          'Transport Operations',
          '+8801000000000',
          'Bus 12'
      )
      ON CONFLICT DO NOTHING;
    `);

    const insertNotifRes = await client.query(`
      INSERT INTO "Notification" ("id", "title", "message")
      VALUES
          (
              'e0000000-0000-0000-0000-000000000011',
              'SQLOP: Temp Verification Alert A',
              'Temporary verification alert inserted by /api/sql-operations.'
          ),
          (
              'e0000000-0000-0000-0000-000000000012',
              'SQLOP: Temp Verification Alert B',
              'Temporary verification alert inserted by /api/sql-operations.'
          )
      ON CONFLICT DO NOTHING;
    `);

    const insertSnapshotRes = await client.query(`
      INSERT INTO "FleetAnalyticsSnapshot" (
          "snapshotLabel", "busNumber", "totalBoardings",
          "totalTrips", "totalKilometers", "averageHours"
      )
      VALUES
          ('SQLOP-BUS-12',   'Bus 12', 0, 0, 0, 0),
          ('SQLOP-BUS-07',   'Bus 07', 0, 0, 0, 0),
          ('SQLOP-BUS-99',   'Bus 99', 0, 0, 0, 0),
          ('SQLOP-TEMP-ROW', 'Bus 03', 0, 0, 0, 0)
      ON CONFLICT ("snapshotLabel") DO NOTHING;
    `);

    // === 3. UPDATE ===
    // 3a. Row Update (single specific row using WHERE id = ... AND email = ...)
    const rowUpdateRes = await client.query(`
      UPDATE "User"
      SET "phone"      = '+8801000000099',
          "department" = 'Verified Transport Operations'
      WHERE "id" = 'e0000000-0000-0000-0000-000000000001'
        AND "email" = 'sqlop.temp@campusbus.local'
      RETURNING "id", "email", "phone", "department";
    `);

    // 3b. Table Update (multiple rows conditionally using WHERE)
    const tableUpdateSnapshotsRes = await client.query(`
      UPDATE "FleetAnalyticsSnapshot" AS s
      SET "totalBoardings" = (
              SELECT COUNT(*)::int
              FROM "BoardingRecord" br
              WHERE br."busNumber" = s."busNumber"
          ),
          "totalTrips" = (
              SELECT COUNT(*)::int
              FROM "DriverActivity" da
              WHERE da."busNumber" = s."busNumber"
          ),
          "totalKilometers" = (
              SELECT COALESCE(ROUND(SUM(da."kilometers")::numeric, 2)::double precision, 0)
              FROM "DriverActivity" da
              WHERE da."busNumber" = s."busNumber"
          ),
          "averageHours" = (
              SELECT COALESCE(ROUND(AVG(da."hoursDriven")::numeric, 2)::double precision, 0)
              FROM "DriverActivity" da
              WHERE da."busNumber" = s."busNumber"
          ),
          "generatedAt" = CURRENT_TIMESTAMP
      WHERE s."snapshotLabel" LIKE 'SQLOP-%'
      RETURNING "snapshotLabel", "busNumber", "totalBoardings", "totalTrips", "totalKilometers", "averageHours";
    `);

    const tableUpdateNotifRes = await client.query(`
      UPDATE "Notification"
      SET "message" = 'Updated conditionally by SQLOP Table Update.'
      WHERE "title" LIKE 'SQLOP:%'
      RETURNING "id", "title";
    `);

    // 3c. Column Update (ALTER TABLE ADD COLUMN IF NOT EXISTS / ALTER COLUMN + UPDATE)
    await client.query(`
      ALTER TABLE "FleetAnalyticsSnapshot"
          ADD COLUMN IF NOT EXISTS "auditStatus" VARCHAR(50);
    `);

    await client.query(`
      ALTER TABLE "FleetAnalyticsSnapshot"
          ALTER COLUMN "auditStatus" SET DEFAULT 'PENDING';
    `);

    const columnUpdateRes = await client.query(`
      UPDATE "FleetAnalyticsSnapshot"
      SET "auditStatus" = 'VERIFIED'
      WHERE "snapshotLabel" LIKE 'SQLOP-%'
      RETURNING "snapshotLabel", "auditStatus";
    `);

    // === 4. DELETE ===
    const deleteNotifRes = await client.query(`
      DELETE FROM "Notification"
      WHERE "id" IN (
          'e0000000-0000-0000-0000-000000000011',
          'e0000000-0000-0000-0000-000000000012'
      )
        AND "title" LIKE 'SQLOP:%'
      RETURNING "id", "title";
    `);

    const deleteUserRes = await client.query(`
      DELETE FROM "User"
      WHERE "id" = 'e0000000-0000-0000-0000-000000000001'
        AND "email" = 'sqlop.temp@campusbus.local'
      RETURNING "id", "email";
    `);

    const deleteSnapshotRes = await client.query(`
      DELETE FROM "FleetAnalyticsSnapshot"
      WHERE "snapshotLabel" = 'SQLOP-TEMP-ROW'
        AND "busNumber" = 'Bus 03'
      RETURNING "snapshotLabel", "busNumber";
    `);

    // === 5. SELECT ===
    const selectActiveBusesRes = await client.query(`
      SELECT
          "busNumber",
          "status",
          "capacity",
          "trackingStatus",
          "speedKmH"
      FROM "Bus"
      WHERE "status" = 'ACTIVE'
        AND "capacity" >= 40
      ORDER BY "busNumber" ASC;
    `);

    const selectUsersRes = await client.query(`
      SELECT "name", "email", "role", "busNumber"
      FROM "User"
      WHERE "role" IN ('DRIVER', 'STUDENT')
      ORDER BY "role" ASC, "name" ASC;
    `);

    // === 6. AGGREGATE FUNCTIONS ===
    const aggregateFunctionsRes = await client.query(`
      SELECT
          "busNumber",
          COUNT(*)::int                                                        AS "tripCount",
          COALESCE(ROUND(SUM("kilometers")::numeric, 2)::double precision, 0)  AS "totalKilometers",
          COALESCE(ROUND(AVG("kilometers")::numeric, 2)::double precision, 0)  AS "avgKilometers",
          COALESCE(ROUND(MIN("kilometers")::numeric, 2)::double precision, 0)  AS "minKilometers",
          COALESCE(ROUND(MAX("kilometers")::numeric, 2)::double precision, 0)  AS "maxKilometers",
          COALESCE(ROUND(SUM("hoursDriven")::numeric, 2)::double precision, 0) AS "totalHoursDriven"
      FROM "DriverActivity"
      GROUP BY "busNumber"
      HAVING COUNT(*) >= 1
         AND SUM("kilometers") > 0
      ORDER BY "totalKilometers" DESC, "busNumber" ASC;
    `);

    // === 7. JOIN ===
    const innerJoinRes = await client.query(`
      SELECT
          b."busNumber",
          b."status",
          u."name"  AS "driverName",
          u."email" AS "driverEmail"
      FROM "Bus" b
      INNER JOIN "User" u ON u."id" = b."driverId"
      ORDER BY b."busNumber" ASC;
    `);

    const leftJoinRes = await client.query(`
      SELECT
          b."busNumber",
          b."status",
          r."name"      AS "routeName",
          r."schedules" AS "schedules"
      FROM "Bus" b
      LEFT JOIN "Route" r ON r."busId" = b."busNumber"
      ORDER BY b."busNumber" ASC;
    `);

    const rightJoinRes = await client.query(`
      SELECT
          r."name" AS "routeName",
          b."busNumber",
          b."status"
      FROM "Bus" b
      RIGHT JOIN "Route" r ON b."busNumber" = r."busId"
      ORDER BY r."name" ASC;
    `);

    const fullJoinRes = await client.query(`
      SELECT
          b."busNumber",
          b."status" AS "busStatus",
          u."name"   AS "userName",
          u."role"   AS "userRole"
      FROM "Bus" b
      FULL JOIN "User" u ON u."id" = b."driverId"
      ORDER BY b."busNumber" ASC NULLS LAST, u."name" ASC NULLS LAST;
    `);

    // === 8. SUB QUERY ===
    const subqueryWhereRes = await client.query(`
      SELECT "busNumber", "capacity", "status"
      FROM "Bus"
      WHERE "capacity" > (SELECT AVG("capacity") FROM "Bus")
      ORDER BY "capacity" DESC;
    `);

    const subquerySelectRes = await client.query(`
      SELECT
          b."busNumber",
          (
              SELECT COUNT(*)::int
              FROM "BoardingRecord" br
              WHERE br."busNumber" = b."busNumber"
          ) AS "boardingCount",
          (
              SELECT COUNT(*)::int
              FROM "DriverActivity" da
              WHERE da."busNumber" = b."busNumber"
          ) AS "tripCount"
      FROM "Bus" b
      ORDER BY b."busNumber" ASC;
    `);

    // === 9. GROUP BY ===
    const groupByBoardingsRes = await client.query(`
      SELECT
          "busNumber",
          COUNT(*)::int                    AS "boardingCount",
          COUNT(DISTINCT "studentId")::int AS "uniqueStudents",
          MIN("timestamp")                 AS "firstBoarding",
          MAX("timestamp")                 AS "lastBoarding"
      FROM "BoardingRecord"
      GROUP BY "busNumber"
      ORDER BY "boardingCount" DESC, "busNumber" ASC;
    `);

    const groupByUsersRes = await client.query(`
      SELECT
          "role",
          COUNT(*)::int AS "userCount"
      FROM "User"
      GROUP BY "role"
      ORDER BY "userCount" DESC;
    `);

    // === 10. HAVING ===
    const havingTripsRes = await client.query(`
      SELECT
          "busNumber",
          COUNT(*)::int                                                        AS "tripCount",
          COALESCE(ROUND(SUM("kilometers")::numeric, 2)::double precision, 0)  AS "totalKilometers"
      FROM "DriverActivity"
      GROUP BY "busNumber"
      HAVING COUNT(*) >= 1
         AND SUM("kilometers") > 0
      ORDER BY "totalKilometers" DESC, "busNumber" ASC;
    `);

    const havingRolesRes = await client.query(`
      SELECT
          "role",
          COUNT(*)::int AS "userCount"
      FROM "User"
      GROUP BY "role"
      HAVING COUNT(*) >= 2
      ORDER BY "userCount" DESC;
    `);

    return {
      executedAt: new Date().toISOString(),
      database: "Neon PostgreSQL (DATABASE_URL)",
      operations: {
        "1_createTable": {
          table: "FleetAnalyticsSnapshot",
          status: "verified_exists",
        },
        "2_insert": {
          tempUserInserted: insertUserRes.rowCount ?? 0,
          tempNotificationsInserted: insertNotifRes.rowCount ?? 0,
          snapshotsInserted: insertSnapshotRes.rowCount ?? 0,
        },
        "3_update": {
          rowUpdate: {
            updatedCount: rowUpdateRes.rowCount ?? 0,
            rows: rowUpdateRes.rows,
          },
          tableUpdate: {
            snapshotsUpdated: tableUpdateSnapshotsRes.rowCount ?? 0,
            notificationsUpdated: tableUpdateNotifRes.rowCount ?? 0,
            snapshotRows: tableUpdateSnapshotsRes.rows,
          },
          columnUpdate: {
            columnAdded: "FleetAnalyticsSnapshot.auditStatus",
            updatedCount: columnUpdateRes.rowCount ?? 0,
            rows: columnUpdateRes.rows,
          },
        },
        "4_delete": {
          deletedTempNotifications: deleteNotifRes.rowCount ?? 0,
          deletedTempUsers: deleteUserRes.rowCount ?? 0,
          deletedTempSnapshots: deleteSnapshotRes.rowCount ?? 0,
        },
        "5_select": {
          activeBuses: selectActiveBusesRes.rows,
          driversAndStudents: selectUsersRes.rows,
        },
        "6_aggregateFunctions": {
          busTelemetryStats: aggregateFunctionsRes.rows,
        },
        "7_join": {
          innerJoin: innerJoinRes.rows,
          leftJoin: leftJoinRes.rows,
          rightJoin: rightJoinRes.rows,
          fullJoin: fullJoinRes.rows,
        },
        "8_subQuery": {
          aboveAverageCapacityBuses: subqueryWhereRes.rows,
          perBusCounts: subquerySelectRes.rows,
        },
        "9_groupBy": {
          boardingsByBus: groupByBoardingsRes.rows,
          usersByRole: groupByUsersRes.rows,
        },
        "10_having": {
          activeBusesWithPositiveDistance: havingTripsRes.rows,
          rolesWithAtLeastTwoUsers: havingRolesRes.rows,
        },
      },
    };
  } finally {
    client.release();
  }
}

export async function GET() {
  try {
    const result = await executeSqlOperations();
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST() {
  try {
    const result = await executeSqlOperations();
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("POST /api/sql-operations failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
