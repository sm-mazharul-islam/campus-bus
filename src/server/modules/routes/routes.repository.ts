import { prisma } from "@/server/db";
import type { CreateRouteDTO, UpdateRouteDTO } from "./routes.types";

/**
 * SQL Data Access Layer for Routes and Transit Schedules.
 */
export class RoutesRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: RoutesRepository] Querying SELECT * FROM Route ORDER BY name ASC");
    return prisma.route.findMany({
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Querying SELECT * FROM Route WHERE id = '${id}'`);
    return prisma.route.findUnique({
      where: { id },
    });
  }

  async findByBusId(busId: string) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Querying SELECT * FROM Route WHERE busId = '${busId}'`);
    return prisma.route.findFirst({
      where: { busId },
    });
  }

  async create(data: CreateRouteDTO) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Inserting new Route: '${data.name}' with bus '${data.busId || 'None'}'`);
    return prisma.route.create({
      data: {
        name: data.name,
        stops: data.stops,
        schedules: data.schedules,
        busId: data.busId || null,
      },
    });
  }

  async update(id: string, data: UpdateRouteDTO) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Updating Route: '${id}'`);
    return prisma.route.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Deleting Route: '${id}'`);
    return prisma.route.delete({
      where: { id },
    });
  }
}

export const routesRepository = new RoutesRepository();
