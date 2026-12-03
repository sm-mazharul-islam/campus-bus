/**
 * CampusBus Backend Server — Enterprise Modular Architecture
 *
 * Layers:
 * 1. Model / DTO Layer: *.model.ts & *.types.ts
 * 2. SQL Repository Layer: *.repository.ts (direct Prisma PostgreSQL data-access)
 * 3. Business Service Layer: *.service.ts (business rules, validations, error formatting)
 * 4. Controller Layer: *.controller.ts (entrypoint controllers with rich console logs)
 * 5. Routing Layer: Next.js Server Actions & API Routes (thin HTTP / RPC wrappers)
 */

// Database Layer
export * from "./db";

// Common Layer
export * from "./common";

// Domain Modules
export * from "./modules/buses";
export * from "./modules/routes";
export * from "./modules/users";
export * from "./modules/auth";
export * from "./modules/notifications";
export * from "./modules/boarding";
export * from "./modules/analytics";

import { prisma, pool, checkDatabaseHealth } from "./db";
import { busesService, busesRepository, busesController } from "./modules/buses";
import { routesService, routesRepository, routesController } from "./modules/routes";
import { usersService, usersRepository, usersController } from "./modules/users";
import { authService, authRepository, authController } from "./modules/auth";
import { notificationsService, notificationsRepository, notificationsController } from "./modules/notifications";
import { boardingService, boardingRepository, boardingController } from "./modules/boarding";
import { analyticsService, analyticsRepository, analyticsController } from "./modules/analytics";

/**
 * Unified Backend Server Facade
 */
export const backendServer = {
  db: {
    client: prisma,
    pool,
    health: checkDatabaseHealth,
  },
  controllers: {
    buses: busesController,
    routes: routesController,
    users: usersController,
    auth: authController,
    notifications: notificationsController,
    boarding: boardingController,
    analytics: analyticsController,
  },
  services: {
    buses: busesService,
    routes: routesService,
    users: usersService,
    auth: authService,
    notifications: notificationsService,
    boarding: boardingService,
    analytics: analyticsService,
  },
  repositories: {
    buses: busesRepository,
    routes: routesRepository,
    users: usersRepository,
    auth: authRepository,
    notifications: notificationsRepository,
    boarding: boardingRepository,
    analytics: analyticsRepository,
  },
};

export default backendServer;
