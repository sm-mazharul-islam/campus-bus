export type BusStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";
export type TrackingStatus = "SHARING_LIVE" | "SHARING_STOPPED" | "OFFLINE";

export interface BusDTO {
  id: string;
  busNumber: string;
  driverId: string | null;
  driverName: string | null;
  capacity: number;
  status: BusStatus;
  currentLat: number;
  currentLng: number;
  isTracking: boolean;
  trackingStatus: TrackingStatus;
  speedKmH: number;
  heading: number | null;
  lastLocationUpdate: string;
  emergencySosActive?: boolean;
  emergencyIssue?: string | null;
  emergencyReportedAt?: string | null;
  updatedAt: Date;
}

export interface UpdateBusLocationDTO {
  busNumber: string;
  lat: number;
  lng: number;
  speedKmH?: number;
  trackingStatus?: TrackingStatus;
  heading?: number;
}

export interface SetBusTrackingStatusDTO {
  busNumber: string;
  isTracking: boolean;
  status?: TrackingStatus;
}

export interface CreateBusDTO {
  busNumber: string;
  capacity?: number;
  status?: BusStatus;
  driverId?: string | null;
  driverName?: string | null;
}

export interface UpdateBusDTO {
  capacity?: number;
  status?: BusStatus;
  driverId?: string | null;
  driverName?: string | null;
}
