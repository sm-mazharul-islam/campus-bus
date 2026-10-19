/**
 * Re-exporting prisma from modular backend database layer
 * for backward compatibility across existing imports.
 */
export { prisma, pool, checkDatabaseHealth } from "@/server/db";
