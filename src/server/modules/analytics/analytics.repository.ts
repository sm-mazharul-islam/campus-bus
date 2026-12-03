import { prisma } from "@/server/db";
import type {
  ActiveFleetRow,
  AggregateByBusRow,
  AggregateSummaryRow,
  BoardingGroupRow,
  BoardingHavingRow,
  BusCapacitySubqueryRow,
  BusRouteLeftJoinRow,
  BusSubquerySelectRow,
  DriverBusInnerJoinRow,
  DriverExistsRow,
  RouteBusRightJoinRow,
  SnapshotRow,
  UserBusFullJoinRow,
} from "./analytics.types";

/**
 * Read-only SQL Data Access Layer for the admin analytics/report endpoint.
 * Every query is static (no string interpolation), so identifiers are safe and
 * parameter binding is handled by Prisma where values are ever added.
 */
export class AnalyticsRepository {
  // === 6. AGGREGATE FUNCTIONS ===
  async getAggregateSummary(): Promise<AggregateSummaryRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running COUNT/SUM/AVG/MIN/MAX aggregate report");
    return prisma.$queryRaw<AggregateSummaryRow[]>`
      SELECT
          COUNT(*)::int                                                        AS "totalActivities",
          COUNT(DISTINCT "driverId")::int                                      AS "uniqueDrivers",
          COALESCE(ROUND(SUM("kilometers")::numeric, 2)::double precision, 0)  AS "totalKilometers",
          COALESCE(ROUND(AVG("kilometers")::numeric, 2)::double precision, 0)  AS "avgKilometers",
          COALESCE(ROUND(MIN("kilometers")::numeric, 2)::double precision, 0)  AS "minKilometers",
          COALESCE(ROUND(MAX("kilometers")::numeric, 2)::double precision, 0)  AS "maxKilometers",
          COALESCE(ROUND(SUM("hoursDriven")::numeric, 2)::double precision, 0) AS "totalHoursDriven"
      FROM "DriverActivity"
    `;
  }

  async getAggregateByBus(): Promise<AggregateByBusRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running COUNT/SUM/AVG/MIN/MAX with GROUP BY + HAVING");
    return prisma.$queryRaw<AggregateByBusRow[]>`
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
      ORDER BY "totalKilometers" DESC, "busNumber" ASC
    `;
  }

  // === 5. SELECT ===
  async getActiveFleet(): Promise<ActiveFleetRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running filtered SELECT on active fleet");
    return prisma.$queryRaw<ActiveFleetRow[]>`
      SELECT "busNumber", "status", "capacity", "trackingStatus", "speedKmH"
      FROM "Bus"
      WHERE "status" = 'ACTIVE'
      ORDER BY "busNumber" ASC
    `;
  }

  // === 7. JOIN ===
  async getInnerJoinDriverBus(): Promise<DriverBusInnerJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running INNER JOIN Bus -> User");
    return prisma.$queryRaw<DriverBusInnerJoinRow[]>`
      SELECT
          b."busNumber",
          b."status",
          u."name"  AS "driverName",
          u."email" AS "driverEmail"
      FROM "Bus" b
      INNER JOIN "User" u ON u."id" = b."driverId"
      ORDER BY b."busNumber" ASC
    `;
  }

  async getLeftJoinBusRoute(): Promise<BusRouteLeftJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running LEFT JOIN Bus -> Route");
    return prisma.$queryRaw<BusRouteLeftJoinRow[]>`
      SELECT
          b."busNumber",
          b."status",
          r."name" AS "routeName"
      FROM "Bus" b
      LEFT JOIN "Route" r ON r."busId" = b."busNumber"
      ORDER BY b."busNumber" ASC
    `;
  }

  async getRightJoinRouteBus(): Promise<RouteBusRightJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running RIGHT JOIN Route -> Bus");
    return prisma.$queryRaw<RouteBusRightJoinRow[]>`
      SELECT
          r."name" AS "routeName",
          b."busNumber",
          b."status"
      FROM "Bus" b
      RIGHT JOIN "Route" r ON b."busNumber" = r."busId"
      ORDER BY r."name" ASC
    `;
  }

  async getFullJoinUserBus(): Promise<UserBusFullJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running FULL JOIN User <-> Bus");
    return prisma.$queryRaw<UserBusFullJoinRow[]>`
      SELECT
          b."busNumber",
          b."status" AS "busStatus",
          u."name"   AS "driverName",
          u."role"   AS "driverRole"
      FROM "Bus" b
      FULL JOIN "User" u ON u."id" = b."driverId"
      ORDER BY b."busNumber" ASC NULLS LAST, u."name" ASC NULLS LAST
    `;
  }

  // === 9. GROUP BY ===
  async getBoardingGroupBy(): Promise<BoardingGroupRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running GROUP BY on BoardingRecord");
    return prisma.$queryRaw<BoardingGroupRow[]>`
      SELECT
          "busNumber",
          COUNT(*)::int                    AS "boardingCount",
          COUNT(DISTINCT "studentId")::int AS "uniqueStudents",
          MIN("timestamp")                 AS "firstBoarding",
          MAX("timestamp")                 AS "lastBoarding"
      FROM "BoardingRecord"
      GROUP BY "busNumber"
      ORDER BY "boardingCount" DESC, "busNumber" ASC
    `;
  }

  // === 10. HAVING ===
  async getBoardingHaving(): Promise<BoardingHavingRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running GROUP BY + HAVING on BoardingRecord");
    return prisma.$queryRaw<BoardingHavingRow[]>`
      SELECT
          "busNumber",
          COUNT(*)::int AS "boardingCount"
      FROM "BoardingRecord"
      GROUP BY "busNumber"
      HAVING COUNT(*) >= 1
      ORDER BY "boardingCount" DESC, "busNumber" ASC
    `;
  }

  // === 8. SUB QUERY ===
  async getAboveAverageCapacityBuses(): Promise<BusCapacitySubqueryRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running WHERE subquery on fleet capacity");
    return prisma.$queryRaw<BusCapacitySubqueryRow[]>`
      SELECT "busNumber", "capacity", "status"
      FROM "Bus"
      WHERE "capacity" > (SELECT AVG("capacity") FROM "Bus")
      ORDER BY "capacity" DESC
    `;
  }

  async getPerBusCounts(): Promise<BusSubquerySelectRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running SELECT subqueries per bus");
    return prisma.$queryRaw<BusSubquerySelectRow[]>`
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
      ORDER BY b."busNumber" ASC
    `;
  }

  async getDriversWithAssignedBus(): Promise<DriverExistsRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running EXISTS subquery for assigned drivers");
    return prisma.$queryRaw<DriverExistsRow[]>`
      SELECT u."name", u."email", u."role"
      FROM "User" u
      WHERE u."role" = 'DRIVER'
        AND EXISTS (
            SELECT 1
            FROM "Bus" b
            WHERE b."driverId" = u."id"
        )
      ORDER BY u."name" ASC
    `;
  }

  /**
   * Snapshot table is created by prisma/sql_showcase.sql. If that script has not
   * been applied yet, return an empty list instead of failing the whole report.
   */
  async getSnapshots(): Promise<SnapshotRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Reading showcase analytics snapshots");
    try {
      return await prisma.$queryRaw<SnapshotRow[]>`
        SELECT
            "snapshotLabel",
            "busNumber",
            "totalBoardings",
            "totalTrips",
            "totalKilometers",
            "averageHours",
            "generatedAt"
        FROM "FleetAnalyticsSnapshot"
        WHERE "snapshotLabel" LIKE 'SQLOP-%'
           OR "snapshotLabel" LIKE 'SHOWCASE-%'
        ORDER BY "generatedAt" DESC
      `;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn(
        "⚠️ [SQL DB: AnalyticsRepository] FleetAnalyticsSnapshot is not available yet. Run prisma/sql_showcase.sql to enable snapshot reporting:",
        message
      );
      return [];
    }
  }
}

export const analyticsRepository = new AnalyticsRepository();
