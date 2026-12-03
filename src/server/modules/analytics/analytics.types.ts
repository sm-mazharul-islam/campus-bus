/**
 * DTOs and raw-row shapes for the admin analytics/report module.
 * Covers PostgreSQL SELECT, aggregates, JOINs, subqueries, GROUP BY and HAVING.
 */

export interface AggregateSummaryRow {
  totalActivities: number;
  uniqueDrivers: number;
  totalKilometers: number;
  avgKilometers: number;
  minKilometers: number;
  maxKilometers: number;
  totalHoursDriven: number;
}

export interface ActiveFleetRow {
  busNumber: string;
  status: string;
  capacity: number;
  trackingStatus: string;
  speedKmH: number;
}

export interface DriverBusInnerJoinRow {
  busNumber: string;
  status: string;
  driverName: string | null;
  driverEmail: string | null;
}

export interface BusRouteLeftJoinRow {
  busNumber: string;
  status: string;
  routeName: string | null;
}

export interface RouteBusRightJoinRow {
  routeName: string;
  busNumber: string | null;
  status: string | null;
}

export interface UserBusFullJoinRow {
  busNumber: string | null;
  busStatus: string | null;
  driverName: string | null;
  driverRole: string | null;
}

export interface BoardingGroupRow {
  busNumber: string;
  boardingCount: number;
  uniqueStudents: number;
  firstBoarding: Date;
  lastBoarding: Date;
}

export interface BoardingHavingRow {
  busNumber: string;
  boardingCount: number;
}

export interface BusCapacitySubqueryRow {
  busNumber: string;
  capacity: number;
  status: string;
}

export interface BusSubquerySelectRow {
  busNumber: string;
  boardingCount: number;
  tripCount: number;
}

export interface DriverExistsRow {
  name: string;
  email: string;
  role: string;
}

export interface SnapshotRow {
  snapshotLabel: string;
  busNumber: string;
  totalBoardings: number;
  totalTrips: number;
  totalKilometers: number;
  averageHours: number;
  generatedAt: Date;
}

export interface AggregateByBusRow {
  busNumber: string;
  tripCount: number;
  totalKilometers: number;
  avgKilometers: number;
  minKilometers: number;
  maxKilometers: number;
  totalHoursDriven: number;
}

export interface AnalyticsReportDTO {
  generatedAt: string;
  summary: AggregateSummaryRow;
  aggregateByBus: AggregateByBusRow[];
  activeFleet: ActiveFleetRow[];
  joins: {
    inner: DriverBusInnerJoinRow[];
    left: BusRouteLeftJoinRow[];
    right: RouteBusRightJoinRow[];
    full: UserBusFullJoinRow[];
  };
  groupBy: {
    boardingsByBus: Array<{
      busNumber: string;
      boardingCount: number;
      uniqueStudents: number;
      firstBoarding: string;
      lastBoarding: string;
    }>;
    havingAtLeastTwoBoardings: BoardingHavingRow[];
  };
  subqueries: {
    aboveAverageCapacityBuses: BusCapacitySubqueryRow[];
    perBusCounts: BusSubquerySelectRow[];
    driversWithAssignedBus: DriverExistsRow[];
  };
  snapshots: Array<{
    snapshotLabel: string;
    busNumber: string;
    totalBoardings: number;
    totalTrips: number;
    totalKilometers: number;
    averageHours: number;
    generatedAt: string;
  }>;
}
