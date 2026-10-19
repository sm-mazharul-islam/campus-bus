import { routesService, RoutesService } from "./routes.service";
import type { CreateRouteDTO, UpdateRouteDTO } from "./routes.types";

/**
 * Controller for Transit Routes endpoints and Server Actions.
 */
export class RoutesController {
  constructor(private service: RoutesService = routesService) {}

  async getAllRoutes() {
    console.log("🎮 [Controller: RoutesController] Handling getAllRoutes request");
    const result = await this.service.getAllRoutes();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }

  async getRouteById(id: string) {
    console.log(`🎮 [Controller: RoutesController] Handling getRouteById('${id}')`);
    const result = await this.service.getRouteById(id);
    if (!result.success) return null;
    return result.data;
  }

  async createRoute(dto: CreateRouteDTO) {
    console.log(`🎮 [Controller: RoutesController] Handling createRoute('${dto.name}')`);
    const result = await this.service.createRoute(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, route: result.data };
  }

  async updateRoute(id: string, dto: UpdateRouteDTO) {
    console.log(`🎮 [Controller: RoutesController] Handling updateRoute('${id}')`);
    const result = await this.service.updateRoute(id, dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, route: result.data };
  }

  async deleteRoute(id: string) {
    console.log(`🎮 [Controller: RoutesController] Handling deleteRoute('${id}')`);
    const result = await this.service.deleteRoute(id);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true };
  }
}

export const routesController = new RoutesController();
