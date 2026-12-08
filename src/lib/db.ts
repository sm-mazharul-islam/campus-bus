import type { PoolClient, QueryResult, QueryResultRow } from "pg";
import { pool, prisma, checkDatabaseHealth } from "@/server/db";

/**
 * Centralized PostgreSQL Raw SQL Utility (Neon Database via node-postgres `pg`).
 *
 * Reuses the singleton `pool` managed by `@/server/db` so Next.js hot reloads
 * never open duplicate connection pools. All dynamic values MUST be passed via
 * parameterized placeholders ($1, $2, ...) to prevent SQL injection.
 */
export { pool, prisma, checkDatabaseHealth };

/**
 * Executes a single parameterized Raw SQL query against the Neon PostgreSQL pool.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

/**
 * Executes multiple SQL queries inside a single PostgreSQL transaction
 * (`BEGIN` ... `COMMIT`, or `ROLLBACK` on any error).
 */
export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
