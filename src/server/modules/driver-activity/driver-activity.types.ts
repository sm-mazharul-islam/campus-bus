export interface DriverActivityDTO {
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
}

export interface RecordDriverActivityDTO {
  driverId: string;
  driverName: string;
  busNumber: string;
  routeName: string;
  origin?: string;
  destination?: string;
  hoursDriven?: number;
  kilometers?: number;
  status?: "ACTIVE" | "COMPLETED" | "STANDBY";
}
