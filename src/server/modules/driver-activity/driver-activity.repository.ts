import { prisma } from "@/server/db";
import type { RecordDriverActivityDTO } from "./driver-activity.types";

/**
 * SQL Data Access Layer for DriverActivity & Trip Logs.
 */
export class DriverActivityRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: DriverActivityRepository] Querying SELECT * FROM DriverActivity ORDER BY lastActiveAt DESC");
    return prisma.driverActivity.findMany({
      orderBy: { lastActiveAt: "desc" },
    });
  }

  async findByDriverId(driverId: string) {
    console.log(`🗄️ [SQL DB: DriverActivityRepository] Querying DriverActivity for driver: '${driverId}'`);
    return prisma.driverActivity.findMany({
      where: { driverId },
      orderBy: { lastActiveAt: "desc" },
    });
  }

  async upsertActivity(data: RecordDriverActivityDTO) {
    console.log(`🗄️ [SQL DB: DriverActivityRepository] Recording driver trip activity for '${data.driverName}' on '${data.routeName}'`);
    
    // Find active activity for this driver and bus
    const active = await prisma.driverActivity.findFirst({
      where: {
        driverId: data.driverId,
        busNumber: data.busNumber,
        status: "ACTIVE",
      },
    });

    const now = new Date();

    if (active) {
      return prisma.driverActivity.update({
        where: { id: active.id },
        data: {
          routeName: data.routeName,
          origin: data.origin || active.origin,
          destination: data.destination || active.destination,
          hoursDriven: { increment: data.hoursDriven || 0.05 },
          kilometers: { increment: data.kilometers || 0.4 },
          status: data.status || "ACTIVE",
          lastActiveAt: now,
        },
      });
    }

    return prisma.driverActivity.create({
      data: {
        driverId: data.driverId,
        driverName: data.driverName,
        busNumber: data.busNumber,
        routeName: data.routeName,
        origin: data.origin || "University Campus Gate",
        destination: data.destination || "Kodomtoli Terminal",
        hoursDriven: data.hoursDriven || 0.1,
        kilometers: data.kilometers || 1.2,
        status: data.status || "ACTIVE",
        lastActiveAt: now,
      },
    });
  }
}

export const driverActivityRepository = new DriverActivityRepository();
