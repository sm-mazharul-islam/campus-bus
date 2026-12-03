import { analyticsRepository, AnalyticsRepository } from "./analytics.repository";
import type { AnalyticsReportDTO } from "./analytics.types";
import { ok, fail, ServiceResult } from "@/server/common";

/**
 * Business Logic Service that assembles the admin analytics/report payload.
 * Demonstrates SELECT, aggregates, JOINs, subqueries, GROUP BY and HAVING.
 */
export class AnalyticsService {
  constructor(private repo: AnalyticsRepository = analyticsRepository) {}

  async getReport(): Promise<ServiceResult<AnalyticsReportDTO>> {
    console.log("⚙️ [Service: AnalyticsService] Building admin analytics report...");

    try {
      const [
        summaryRows,
        aggregateByBus,
        activeFleet,
        inner,
        left,
        right,
        full,
        boardingsByBus,
        havingAtLeastTwoBoardings,
        aboveAverageCapacityBuses,
        perBusCounts,
        driversWithAssignedBus,
        snapshots,
      ] = await Promise.all([
        this.repo.getAggregateSummary(),
        this.repo.getAggregateByBus(),
        this.repo.getActiveFleet(),
        this.repo.getInnerJoinDriverBus(),
        this.repo.getLeftJoinBusRoute(),
        this.repo.getRightJoinRouteBus(),
        this.repo.getFullJoinUserBus(),
        this.repo.getBoardingGroupBy(),
        this.repo.getBoardingHaving(),
        this.repo.getAboveAverageCapacityBuses(),
        this.repo.getPerBusCounts(),
        this.repo.getDriversWithAssignedBus(),
        this.repo.getSnapshots(),
      ]);

      const summary = summaryRows[0];

      return ok({
        generatedAt: new Date().toISOString(),
        summary: {
          totalActivities: Number(summary?.totalActivities) || 0,
          uniqueDrivers: Number(summary?.uniqueDrivers) || 0,
          totalKilometers: Number(summary?.totalKilometers) || 0,
          avgKilometers: Number(summary?.avgKilometers) || 0,
          minKilometers: Number(summary?.minKilometers) || 0,
          maxKilometers: Number(summary?.maxKilometers) || 0,
          totalHoursDriven: Number(summary?.totalHoursDriven) || 0,
        },
        aggregateByBus: aggregateByBus.map((row) => ({
          busNumber: row.busNumber,
          tripCount: Number(row.tripCount) || 0,
          totalKilometers: Number(row.totalKilometers) || 0,
          avgKilometers: Number(row.avgKilometers) || 0,
          minKilometers: Number(row.minKilometers) || 0,
          maxKilometers: Number(row.maxKilometers) || 0,
          totalHoursDriven: Number(row.totalHoursDriven) || 0,
        })),
        activeFleet,
        joins: { inner, left, right, full },
        groupBy: {
          boardingsByBus: boardingsByBus.map((row) => ({
            busNumber: row.busNumber,
            boardingCount: Number(row.boardingCount) || 0,
            uniqueStudents: Number(row.uniqueStudents) || 0,
            firstBoarding: new Date(row.firstBoarding).toISOString(),
            lastBoarding: new Date(row.lastBoarding).toISOString(),
          })),
          havingAtLeastTwoBoardings,
        },
        subqueries: {
          aboveAverageCapacityBuses,
          perBusCounts,
          driversWithAssignedBus,
        },
        snapshots: snapshots.map((row) => ({
          snapshotLabel: row.snapshotLabel,
          busNumber: row.busNumber,
          totalBoardings: Number(row.totalBoardings) || 0,
          totalTrips: Number(row.totalTrips) || 0,
          totalKilometers: Number(row.totalKilometers) || 0,
          averageHours: Number(row.averageHours) || 0,
          generatedAt: new Date(row.generatedAt).toISOString(),
        })),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("❌ [Service: AnalyticsService] Error generating analytics report:", message);
      return fail(`Failed to generate analytics report: ${message}`, 500);
    }
  }
}

export const analyticsService = new AnalyticsService();
