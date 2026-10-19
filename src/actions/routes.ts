"use server";

import { routesController } from "@/server/modules/routes";
export type { RouteStopDTO as RouteStop, RouteDTO as RouteData } from "@/server/modules/routes";

/**
 * Server Action: Get all transit routes dynamically from the SQL database.
 */
export async function getRoutes() {
  return routesController.getAllRoutes();
}

/**
 * Server Action: Get route by ID.
 */
export async function getRouteById(id: string) {
  return routesController.getRouteById(id);
}

/**
 * Server Action: Create a new transit route.
 */
export async function createRoute(data: {
  name: string;
  stops: string;
  schedules: string;
  busId?: string | null;
}) {
  return routesController.createRoute(data);
}

/**
 * Server Action: Update route.
 */
export async function updateRoute(
  id: string,
  data: {
    name?: string;
    stops?: string;
    schedules?: string;
    busId?: string | null;
  }
) {
  return routesController.updateRoute(id, data);
}

/**
 * Server Action: Assign a fleet bus to an existing route.
 */
export async function assignBusToRoute(routeId: string, busId: string | null) {
  return routesController.updateRoute(routeId, { busId });
}

/**
 * Server Action: Delete route.
 */
export async function deleteRoute(id: string) {
  return routesController.deleteRoute(id);
}
