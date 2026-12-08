import { query } from "@/lib/db";
import type { CreateRouteDTO, UpdateRouteDTO } from "./routes.types";

/**
 * SQL Data Access Layer for Routes and Transit Schedules (PostgreSQL Raw SQL via `pg`).
 */
export class RoutesRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: RoutesRepository] Querying SELECT * FROM \"Route\" ORDER BY \"name\" ASC");
    // SELECT Operation: Retrieve all transit routes sorted alphabetically by name.
    const result = await query(`SELECT * FROM "Route" ORDER BY "name" ASC`);
    return result.rows;
  }

  async findById(id: string) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Querying SELECT * FROM "Route" WHERE "id" = $1`);
    // SELECT Operation: Retrieve a single transit route by its UUID id.
    const result = await query(`SELECT * FROM "Route" WHERE "id" = $1 LIMIT 1`, [id]);
    return result.rows[0] ?? null;
  }

  async findByBusId(busId: string) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Querying SELECT * FROM "Route" WHERE "busId" = $1`);
    // SELECT Operation: Find the first route assigned to a given busNumber.
    const result = await query(`SELECT * FROM "Route" WHERE "busId" = $1 LIMIT 1`, [busId]);
    return result.rows[0] ?? null;
  }

  async create(data: CreateRouteDTO) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Inserting new Route: '${data.name}' with bus '${data.busId || "None"}'`);
    // INSERT Operation: Creates a new transit route and returns the inserted row.
    const result = await query(
      `
      INSERT INTO "Route" ("id", "name", "stops", "schedules", "busId")
      VALUES (gen_random_uuid()::text, $1, $2, $3, $4)
      RETURNING *
      `,
      [data.name, data.stops, data.schedules, data.busId || null]
    );
    return result.rows[0];
  }

  async update(id: string, data: UpdateRouteDTO) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Updating Route: '${id}'`);

    const setClauses: string[] = [];
    const values: unknown[] = [id];

    if (data.name !== undefined) {
      values.push(data.name);
      setClauses.push(`"name" = $${values.length}`);
    }
    if (data.stops !== undefined) {
      values.push(data.stops);
      setClauses.push(`"stops" = $${values.length}`);
    }
    if (data.schedules !== undefined) {
      values.push(data.schedules);
      setClauses.push(`"schedules" = $${values.length}`);
    }
    if (data.busId !== undefined) {
      values.push(data.busId);
      setClauses.push(`"busId" = $${values.length}`);
    }

    if (setClauses.length === 0) {
      return this.findById(id);
    }

    // ROW UPDATE Operation: Updates supplied route fields for a specific route id.
    const result = await query(
      `UPDATE "Route" SET ${setClauses.join(", ")} WHERE "id" = $1 RETURNING *`,
      values
    );

    if (!result.rows[0]) {
      throw new Error(`Route '${id}' not found`);
    }
    return result.rows[0];
  }

  async delete(id: string) {
    console.log(`🗄️ [SQL DB: RoutesRepository] Deleting Route: '${id}'`);
    // DELETE Operation: Deletes a single route record by its UUID id.
    const result = await query(`DELETE FROM "Route" WHERE "id" = $1 RETURNING *`, [id]);
    if (!result.rows[0]) {
      throw new Error(`Route '${id}' not found`);
    }
    return result.rows[0];
  }
}

export const routesRepository = new RoutesRepository();
