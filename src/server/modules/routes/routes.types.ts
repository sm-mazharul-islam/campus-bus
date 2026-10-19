export interface RouteStopDTO {
  name: string;
  lat: number;
  lng: number;
  order: number;
}

export interface RouteDTO {
  id: string;
  name: string;
  stops: string;
  schedules: string;
  busId: string | null;
  parsedStops?: RouteStopDTO[];
  parsedSchedules?: string[];
}

export interface CreateRouteDTO {
  name: string;
  stops: string;
  schedules: string;
  busId?: string | null;
}

export interface UpdateRouteDTO {
  name?: string;
  stops?: string;
  schedules?: string;
  busId?: string | null;
}
