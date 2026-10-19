import { routesRepository, RoutesRepository } from "./routes.repository";
import type { RouteDTO, RouteStopDTO, CreateRouteDTO, UpdateRouteDTO } from "./routes.types";
import { ok, fail, ServiceResult } from "@/server/common";

/**
 * Business Logic Service for Routes and Schedules.
 */
export class RoutesService {
  constructor(private repo: RoutesRepository = routesRepository) {}

  private parseStops(json: string): RouteStopDTO[] {
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private parseSchedules(json: string): string[] {
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private mapToDTO(route: any): RouteDTO {
    return {
      id: route.id,
      name: route.name,
      stops: route.stops,
      schedules: route.schedules,
      busId: route.busId,
      parsedStops: this.parseStops(route.stops),
      parsedSchedules: this.parseSchedules(route.schedules),
    };
  }

  async getAllRoutes(): Promise<ServiceResult<RouteDTO[]>> {
    console.log("⚙️ [Service: RoutesService] Fetching and parsing all routes...");
    try {
      const records = await this.repo.findAll();
      console.log(`⚙️ [Service: RoutesService] Successfully fetched ${records.length} routes.`);
      return ok(records.map((r) => this.mapToDTO(r)));
    } catch (err: any) {
      console.error("❌ [Service: RoutesService] Error in getAllRoutes:", err.message);
      return fail(`Failed to fetch routes: ${err.message}`, 500);
    }
  }

  async getRouteById(id: string): Promise<ServiceResult<RouteDTO>> {
    console.log(`⚙️ [Service: RoutesService] Fetching route: ${id}`);
    try {
      const route = await this.repo.findById(id);
      if (!route) {
        return fail(`Route ${id} not found`, 404, "NOT_FOUND");
      }
      return ok(this.mapToDTO(route));
    } catch (err: any) {
      console.error(`❌ [Service: RoutesService] Error fetching route ${id}:`, err.message);
      return fail(`Error fetching route: ${err.message}`, 500);
    }
  }

  async getRouteByBusId(busId: string): Promise<ServiceResult<RouteDTO | null>> {
    console.log(`⚙️ [Service: RoutesService] Finding route assigned to bus: ${busId}`);
    try {
      const route = await this.repo.findByBusId(busId);
      return ok(route ? this.mapToDTO(route) : null);
    } catch (err: any) {
      return fail(`Error fetching route for bus ${busId}: ${err.message}`, 500);
    }
  }

  async createRoute(dto: CreateRouteDTO): Promise<ServiceResult<RouteDTO>> {
    console.log(`⚙️ [Service: RoutesService] Creating route: '${dto.name}'`);
    if (!dto.name || !dto.name.trim()) {
      return fail("Route name is required", 400);
    }

    try {
      const created = await this.repo.create(dto);
      return ok(this.mapToDTO(created), 201);
    } catch (err: any) {
      return fail(`Failed to create route: ${err.message}`, 500);
    }
  }

  async updateRoute(id: string, dto: UpdateRouteDTO): Promise<ServiceResult<RouteDTO>> {
    console.log(`⚙️ [Service: RoutesService] Updating route: '${id}'`);
    try {
      const updated = await this.repo.update(id, dto);
      return ok(this.mapToDTO(updated));
    } catch (err: any) {
      return fail(`Failed to update route: ${err.message}`, 500);
    }
  }

  async deleteRoute(id: string): Promise<ServiceResult<{ deleted: boolean }>> {
    console.log(`⚙️ [Service: RoutesService] Deleting route: '${id}'`);
    try {
      await this.repo.delete(id);
      return ok({ deleted: true });
    } catch (err: any) {
      return fail(`Failed to delete route: ${err.message}`, 500);
    }
  }
}

export const routesService = new RoutesService();
