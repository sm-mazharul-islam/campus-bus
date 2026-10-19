import { prisma } from "@/server/db";
import type { CreateBusDTO, UpdateBusDTO } from "./buses.types";

/**
 * SQL Data Access Layer for Bus Fleet & Telemetry.
 */
export class BusesRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: BusesRepository] Querying SELECT * FROM Bus ORDER BY busNumber ASC");
    return prisma.bus.findMany({
      orderBy: { busNumber: "asc" },
    });
  }

  async findByBusNumber(busNumber: string) {
    console.log(`🗄️ [SQL DB: BusesRepository] Querying SELECT * FROM Bus WHERE busNumber = '${busNumber}'`);
    return prisma.bus.findUnique({
      where: { busNumber },
    });
  }

  async findById(id: string) {
    console.log(`🗄️ [SQL DB: BusesRepository] Querying SELECT * FROM Bus WHERE id = '${id}'`);
    return prisma.bus.findUnique({
      where: { id },
    });
  }

  async updateLocation(
    busNumber: string,
    data: {
      currentLat: number;
      currentLng: number;
      speedKmH: number;
      heading: number;
      isTracking: boolean;
      trackingStatus: string;
      lastLocationUpdate: Date;
      updatedAt: Date;
    }
  ) {
    console.log(`🗄️ [SQL DB: BusesRepository] Updating Bus '${busNumber}' GPS -> Lat: ${data.currentLat}, Lng: ${data.currentLng}, Speed: ${data.speedKmH}km/h, Tracking: ${data.trackingStatus}`);
    return prisma.bus.update({
      where: { busNumber },
      data,
    });
  }

  async updateTrackingStatus(
    busNumber: string,
    data: {
      isTracking: boolean;
      trackingStatus: string;
      speedKmH?: number;
      lastLocationUpdate: Date;
      updatedAt: Date;
    }
  ) {
    console.log(`🗄️ [SQL DB: BusesRepository] Updating Bus '${busNumber}' status -> isTracking: ${data.isTracking}, Status: ${data.trackingStatus}`);
    return prisma.bus.update({
      where: { busNumber },
      data,
    });
  }

  async create(data: CreateBusDTO & { isTracking: boolean; trackingStatus: string; speedKmH: number }) {
    console.log(`🗄️ [SQL DB: BusesRepository] Inserting new Bus '${data.busNumber}' into database`);
    return prisma.bus.create({
      data: {
        busNumber: data.busNumber,
        capacity: data.capacity ?? 50,
        status: data.status ?? "ACTIVE",
        driverId: data.driverId ?? null,
        driverName: data.driverName ?? null,
        isTracking: data.isTracking,
        trackingStatus: data.trackingStatus,
        speedKmH: data.speedKmH,
      },
    });
  }

  async update(busNumber: string, data: UpdateBusDTO) {
    console.log(`🗄️ [SQL DB: BusesRepository] Updating metadata for Bus '${busNumber}'`);
    return prisma.bus.update({
      where: { busNumber },
      data,
    });
  }

  async delete(busNumber: string) {
    console.log(`🗄️ [SQL DB: BusesRepository] Deleting Bus '${busNumber}'`);
    return prisma.bus.delete({
      where: { busNumber },
    });
  }
}

export const busesRepository = new BusesRepository();
