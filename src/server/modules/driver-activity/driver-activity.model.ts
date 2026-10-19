import type { DriverActivityDTO } from "./driver-activity.types";

/**
 * Domain entity model for DriverActivity log.
 */
export class DriverActivityModel implements DriverActivityDTO {
  id: string;
  driverId: string;
  driverName: string;
  busNumber: string;
  routeName: string;
  origin: string;
  destination: string;
  hoursDriven: number;
  kilometers: number;
  status: "ACTIVE" | "COMPLETED" | "STANDBY";
  lastActiveAt: Date;
  createdAt: Date;

  constructor(data: DriverActivityDTO) {
    this.id = data.id;
    this.driverId = data.driverId;
    this.driverName = data.driverName;
    this.busNumber = data.busNumber;
    this.routeName = data.routeName;
    this.origin = data.origin;
    this.destination = data.destination;
    this.hoursDriven = data.hoursDriven;
    this.kilometers = data.kilometers;
    this.status = data.status;
    this.lastActiveAt = data.lastActiveAt;
    this.createdAt = data.createdAt;
  }
}
