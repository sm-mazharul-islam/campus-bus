import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

/**
 * Global cache interface to maintain a single Prisma client and PG pool instance
 * across hot module reloads in Next.js development.
 */
interface GlobalPrismaContext {
  prisma: PrismaClient | undefined;
  pool: Pool | undefined;
}

const globalForPrisma = globalThis as unknown as GlobalPrismaContext;

// Create or reuse PostgreSQL connection pool
export const pool =
  globalForPrisma.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

// Instantiate Prisma 7 PostgreSQL driver adapter
const adapter = new PrismaPg(pool);

/**
 * Prisma SQL Database Client instance
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.pool = pool;
}
