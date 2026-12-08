import { query } from "@/lib/db";
import { runAggregateOperations } from "@/services/sql/aggregate.sql";
import { runSelectOperations } from "@/services/sql/select.sql";
import { runJoinOperations } from "@/services/sql/joins.sql";
import { runSubqueryOperations } from "@/services/sql/subquery.sql";
import { runGroupByOperations } from "@/services/sql/group-by.sql";
import { runHavingOperations } from "@/services/sql/having.sql";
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
 * Powered directly by node-postgres (`pg`) Raw SQL queries via `@/lib/db` and
 * the organized SQL modules under `src/services/sql/`.
 */
export class AnalyticsRepository {
  // === 6. AGGREGATE FUNCTIONS ===
  async getAggregateSummary(): Promise<AggregateSummaryRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running COUNT/SUM/AVG/MIN/MAX aggregate report via pg");
    const { driverSummary } = await runAggregateOperations();
    return driverSummary ? [driverSummary as AggregateSummaryRow] : [];
  }

  async getAggregateByBus(): Promise<AggregateByBusRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running COUNT/SUM/AVG/MIN/MAX with GROUP BY + HAVING via pg");
    const { busesWithPositiveTrips } = await runHavingOperations({ minTrips: 1, minKilometers: 0 });
    const { perBusTripAggregates } = await runAggregateOperations();
    const positiveSet = new Set(busesWithPositiveTrips.map((b) => String(b.busNumber)));
    return (perBusTripAggregates as AggregateByBusRow[]).filter((row) => positiveSet.has(row.busNumber));
  }

  // === 5. SELECT ===
  async getActiveFleet(): Promise<ActiveFleetRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running filtered SELECT on active fleet via pg");
    const result = await query<ActiveFleetRow>(
      `
      SELECT "busNumber", "status", "capacity", "trackingStatus", "speedKmH"
      FROM "Bus"
      WHERE "status" = $1
      ORDER BY "busNumber" ASC
      `,
      ["ACTIVE"]
    );
    return result.rows;
  }

  async getBoardingHistoryPreview() {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running SELECT on BoardingRecord via pg");
    const { boardingHistory } = await runSelectOperations();
    return boardingHistory;
  }

  // === 7. JOIN ===
  async getInnerJoinDriverBus(): Promise<DriverBusInnerJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running INNER JOIN Bus -> User via pg");
    const { inner } = await runJoinOperations();
    return inner as DriverBusInnerJoinRow[];
  }

  async getLeftJoinBusRoute(): Promise<BusRouteLeftJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running LEFT JOIN Bus -> Route via pg");
    const { left } = await runJoinOperations();
    return left as BusRouteLeftJoinRow[];
  }

  async getRightJoinRouteBus(): Promise<RouteBusRightJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running RIGHT JOIN Route -> Bus via pg");
    const { right } = await runJoinOperations();
    return right as RouteBusRightJoinRow[];
  }

  async getFullJoinUserBus(): Promise<UserBusFullJoinRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running FULL JOIN User <-> Bus via pg");
    const { full } = await runJoinOperations();
    return full as UserBusFullJoinRow[];
  }

  // === 9. GROUP BY ===
  async getBoardingGroupBy(): Promise<BoardingGroupRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running GROUP BY on BoardingRecord via pg");
    const { boardingsByBus } = await runGroupByOperations();
    return boardingsByBus as BoardingGroupRow[];
  }

  // === 10. HAVING ===
  async getBoardingHaving(): Promise<BoardingHavingRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running GROUP BY + HAVING on BoardingRecord via pg");
    const result = await query<BoardingHavingRow>(
      `
      SELECT
        "busNumber",
        COUNT(*)::int AS "boardingCount"
      FROM "BoardingRecord"
      GROUP BY "busNumber"
      HAVING COUNT(*) >= $1
      ORDER BY "boardingCount" DESC, "busNumber" ASC
      `,
      [1]
    );
    return result.rows;
  }

  // === 8. SUB QUERY ===
  async getAboveAverageCapacityBuses(): Promise<BusCapacitySubqueryRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running WHERE subquery on fleet capacity via pg");
    const { aboveAverageCapacityBuses } = await runSubqueryOperations();
    return aboveAverageCapacityBuses as BusCapacitySubqueryRow[];
  }

  async getPerBusCounts(): Promise<BusSubquerySelectRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running SELECT subqueries per bus via pg");
    const { perBusCounts } = await runSubqueryOperations();
    return perBusCounts as BusSubquerySelectRow[];
  }

  async getDriversWithAssignedBus(): Promise<DriverExistsRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Running EXISTS subquery for assigned drivers via pg");
    const { driversWithAssignedBus } = await runSubqueryOperations();
    return driversWithAssignedBus as DriverExistsRow[];
  }

  /**
   * Snapshot table is created by the setup SQL operation (CREATE TABLE IF NOT EXISTS).
   * If not created yet, returns an empty array instead of failing the report.
   */
  async getSnapshots(): Promise<SnapshotRow[]> {
    console.log("🗄️ [SQL DB: AnalyticsRepository] Reading analytics snapshots via pg");
    try {
      const result = await query<SnapshotRow>(
        `
        SELECT
          "snapshotLabel",
          "busNumber",
          "totalBoardings",
          "totalTrips",
          "totalKilometers",
          "averageHours",
          "generatedAt"
        FROM "FleetAnalyticsSnapshot"
        WHERE "snapshotLabel" LIKE $1
           OR "snapshotLabel" LIKE $2
        ORDER BY "generatedAt" DESC
        `,
        ["SQLOP-%", "SHOWCASE-%"]
      );
      return result.rows;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn(
        "⚠️ [SQL DB: AnalyticsRepository] FleetAnalyticsSnapshot is not available yet:",
        message
      );
      return [];
    }
  }
}

export const analyticsRepository = new AnalyticsRepository();
