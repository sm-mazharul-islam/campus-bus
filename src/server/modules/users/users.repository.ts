import { query } from "@/lib/db";
import type { CreateUserDTO } from "./users.types";

/**
 * SQL Data Access Layer for Users and Directory (PostgreSQL Raw SQL via `pg`).
 */
export class UsersRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM \"User\" ORDER BY \"createdAt\" DESC");
    // SELECT Operation: Retrieve all user records ordered newest-first.
    const result = await query(`SELECT * FROM "User" ORDER BY "createdAt" DESC`);
    return result.rows;
  }

  async findById(id: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM "User" WHERE "id" = $1`);
    // SELECT Operation: Retrieve a single user by UUID id.
    const result = await query(`SELECT * FROM "User" WHERE "id" = $1 LIMIT 1`, [id]);
    return result.rows[0] ?? null;
  }

  async findByEmail(email: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM "User" WHERE "email" = $1`);
    // SELECT Operation: Retrieve a single user by email address.
    const result = await query(`SELECT * FROM "User" WHERE "email" = $1 LIMIT 1`, [email]);
    return result.rows[0] ?? null;
  }

  async findByStudentId(studentId: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM "User" WHERE "studentId" = $1`);
    // SELECT Operation: Retrieve a single user by student/driver ID.
    const result = await query(`SELECT * FROM "User" WHERE "studentId" = $1 LIMIT 1`, [studentId]);
    return result.rows[0] ?? null;
  }

  async create(data: CreateUserDTO) {
    console.log(`🗄️ [SQL DB: UsersRepository] Inserting new User '${data.email}' (Role: ${data.role})`);
    // INSERT Operation: Creates a new user account in PostgreSQL and returns the inserted row.
    const result = await query(
      `
      INSERT INTO "User" (
        "id", "name", "email", "password", "role",
        "studentId", "department", "batch", "phone", "busNumber"
      )
      VALUES (
        gen_random_uuid()::text, $1, $2, $3, $4,
        $5, $6, $7, $8, $9
      )
      RETURNING *
      `,
      [
        data.name,
        data.email,
        data.password,
        data.role,
        data.studentId || null,
        data.department || null,
        data.batch || null,
        data.phone || null,
        data.busNumber || null,
      ]
    );
    return result.rows[0];
  }

  async findDrivers() {
    console.log("🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM \"User\" WHERE \"role\" = 'DRIVER'");
    // SELECT Operation: Retrieve all users whose role is 'DRIVER', sorted by name ASC.
    const result = await query(
      `SELECT * FROM "User" WHERE "role" = $1 ORDER BY "name" ASC`,
      ["DRIVER"]
    );
    return result.rows;
  }

  async updateRole(idOrEmail: string, role: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Updating User '${idOrEmail}' role to '${role}'`);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrEmail);

    // ROW UPDATE Operation: Updates role for one user matched by UUID id or normalized email.
    const result = isUuid
      ? await query(`UPDATE "User" SET "role" = $2 WHERE "id" = $1 RETURNING *`, [idOrEmail, role])
      : await query(`UPDATE "User" SET "role" = $2 WHERE "email" = $1 RETURNING *`, [
          idOrEmail.toLowerCase().trim(),
          role,
        ]);

    if (!result.rows[0]) {
      throw new Error(`User '${idOrEmail}' not found`);
    }
    return result.rows[0];
  }

  async updateBusNumber(idOrEmail: string, busNumber: string | null) {
    console.log(`🗄️ [SQL DB: UsersRepository] Updating User '${idOrEmail}' bus pass to '${busNumber || "None"}'`);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrEmail);

    // ROW UPDATE Operation: Updates busNumber for one user matched by UUID id or normalized email.
    const result = isUuid
      ? await query(`UPDATE "User" SET "busNumber" = $2 WHERE "id" = $1 RETURNING *`, [idOrEmail, busNumber])
      : await query(`UPDATE "User" SET "busNumber" = $2 WHERE "email" = $1 RETURNING *`, [
          idOrEmail.toLowerCase().trim(),
          busNumber,
        ]);

    if (!result.rows[0]) {
      throw new Error(`User '${idOrEmail}' not found`);
    }
    return result.rows[0];
  }

  async update(id: string, data: Partial<CreateUserDTO>) {
    console.log(`🗄️ [SQL DB: UsersRepository] Updating User '${id}' fields`);

    const setClauses: string[] = [];
    const values: unknown[] = [id];

    if (data.name) {
      values.push(data.name);
      setClauses.push(`"name" = $${values.length}`);
    }
    if (data.email) {
      values.push(data.email.toLowerCase().trim());
      setClauses.push(`"email" = $${values.length}`);
    }
    if (data.role) {
      values.push(data.role);
      setClauses.push(`"role" = $${values.length}`);
    }
    if (data.studentId !== undefined) {
      values.push(data.studentId);
      setClauses.push(`"studentId" = $${values.length}`);
    }
    if (data.department !== undefined) {
      values.push(data.department);
      setClauses.push(`"department" = $${values.length}`);
    }
    if (data.batch !== undefined) {
      values.push(data.batch);
      setClauses.push(`"batch" = $${values.length}`);
    }
    if (data.phone !== undefined) {
      values.push(data.phone);
      setClauses.push(`"phone" = $${values.length}`);
    }
    if (data.busNumber !== undefined) {
      values.push(data.busNumber);
      setClauses.push(`"busNumber" = $${values.length}`);
    }

    if (setClauses.length === 0) {
      return this.findById(id);
    }

    // ROW UPDATE Operation: Updates supplied profile fields for a single user id.
    const result = await query(
      `UPDATE "User" SET ${setClauses.join(", ")} WHERE "id" = $1 RETURNING *`,
      values
    );

    if (!result.rows[0]) {
      throw new Error(`User '${id}' not found`);
    }
    return result.rows[0];
  }

  async delete(id: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Deleting User '${id}'`);
    // DELETE Operation: Deletes a single user record matching the exact UUID id.
    const result = await query(`DELETE FROM "User" WHERE "id" = $1 RETURNING *`, [id]);
    if (!result.rows[0]) {
      throw new Error(`User '${id}' not found`);
    }
    return result.rows[0];
  }
}

export const usersRepository = new UsersRepository();
