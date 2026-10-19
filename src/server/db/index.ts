export { prisma, pool } from "./client";

/**
 * Health check helper for SQL database connectivity.
 */
export async function checkDatabaseHealth(): Promise<{ ok: boolean; timestamp: Date; error?: string }> {
  try {
    const { prisma } = await import("./client");
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true, timestamp: new Date() };
  } catch (err: any) {
    return { ok: false, timestamp: new Date(), error: err.message };
  }
}
