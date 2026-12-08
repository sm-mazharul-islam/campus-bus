import { usersRepository, UsersRepository } from "./users.repository";
import type { UserDTO, CreateUserDTO, UpdateUserRoleDTO, UpdateUserBusDTO } from "./users.types";
import { ok, fail, ServiceResult } from "@/server/common";
import { query, withTransaction } from "@/lib/db";

/**
 * Business Logic Service for User Management.
 */
export class UsersService {
  constructor(private repo: UsersRepository = usersRepository) {}

  private mapToDTO(u: any): UserDTO {
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      studentId: u.studentId,
      department: u.department,
      batch: u.batch,
      phone: u.phone,
      busNumber: u.busNumber,
      profileImage: u.profileImage,
      createdAt: u.createdAt,
    };
  }

  async getAllUsers(): Promise<ServiceResult<UserDTO[]>> {
    console.log("⚙️ [Service: UsersService] Fetching all registered users...");
    try {
      const users = await this.repo.findAll();
      console.log(`⚙️ [Service: UsersService] Successfully fetched ${users.length} users.`);
      return ok(users.map((u) => this.mapToDTO(u)));
    } catch (err: any) {
      console.error("❌ [Service: UsersService] Error in getAllUsers:", err.message);
      return fail(`Failed to fetch users: ${err.message}`, 500);
    }
  }

  async getDrivers(): Promise<ServiceResult<UserDTO[]>> {
    console.log("⚙️ [Service: UsersService] Fetching all registered drivers...");
    try {
      const drivers = await this.repo.findDrivers();
      return ok(drivers.map((d) => this.mapToDTO(d)));
    } catch (err: any) {
      console.error("❌ [Service: UsersService] Error in getDrivers:", err.message);
      return fail(`Failed to fetch drivers: ${err.message}`, 500);
    }
  }

  async getUserById(id: string): Promise<ServiceResult<UserDTO>> {
    console.log(`⚙️ [Service: UsersService] Fetching user: ${id}`);
    try {
      const user = await this.repo.findById(id);
      if (!user) {
        return fail(`User ${id} not found`, 404, "NOT_FOUND");
      }
      return ok(this.mapToDTO(user));
    } catch (err: any) {
      console.error(`❌ [Service: UsersService] Error fetching user ${id}:`, err.message);
      return fail(`Error fetching user: ${err.message}`, 500);
    }
  }

  async createUser(dto: CreateUserDTO): Promise<ServiceResult<UserDTO>> {
    const { name, email, password, role, studentId } = dto;
    console.log(`⚙️ [Service: UsersService] Admin creating user: ${email} (${role})`);

    if (!name || !email || !password || !role) {
      return fail("Name, email, password, and role are required", 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (role === "STUDENT") {
      if (!studentId || studentId.length !== 12 || !/^\d+$/.test(studentId)) {
        return fail("Student ID must be exactly 12 numeric digits", 400);
      }
    }

    try {
      const existingEmail = await this.repo.findByEmail(normalizedEmail);
      if (existingEmail) {
        return fail("An account with this email address already exists", 409, "CONFLICT");
      }

      if (studentId) {
        const existingStudent = await this.repo.findByStudentId(studentId.trim());
        if (existingStudent) {
          return fail("An account with this Student ID already exists", 409, "CONFLICT");
        }
      }

      const created = await this.repo.create({
        ...dto,
        email: normalizedEmail,
        studentId: studentId ? studentId.trim() : null,
      });

      // If user is a DRIVER with assigned bus, synchronize Bus table using Raw SQL!
      if (role === "DRIVER" && dto.busNumber) {
        console.log(`🗄️ [SQL DB: UsersService] Synchronizing Bus table: Assigning '${dto.busNumber}' to driver '${created.name}' (${created.id})`);
        await query(
          `UPDATE "Bus" SET "driverId" = $1, "driverName" = $2, "updatedAt" = CURRENT_TIMESTAMP WHERE "busNumber" = $3`,
          [created.id, created.name, dto.busNumber]
        );
      }

      console.log(`✅ [Service: UsersService] Admin successfully created user: ${created.id}`);
      return ok(this.mapToDTO(created), 201);
    } catch (err: any) {
      console.error("❌ [Service: UsersService] Create user error:", err.message);
      return fail(`Failed to create user: ${err.message}`, 500);
    }
  }

  async updateUserRole(dto: UpdateUserRoleDTO): Promise<ServiceResult<UserDTO>> {
    console.log(`⚙️ [Service: UsersService] Updating user role for ${dto.userId} -> ${dto.role}`);
    const targetRole = dto.role.toUpperCase();
    if (!["STUDENT", "DRIVER", "ADMIN"].includes(targetRole)) {
      return fail("Invalid role specified. Must be STUDENT, DRIVER, or ADMIN.", 400);
    }

    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(dto.userId);
      const user = isUuid ? await this.repo.findById(dto.userId) : await this.repo.findByEmail(dto.userId);

      // If driver is demoted from DRIVER, clear any linked bus in PostgreSQL.
      if (user && user.role === "DRIVER" && targetRole !== "DRIVER") {
        await query(
          `UPDATE "Bus" SET "driverId" = NULL, "driverName" = NULL, "updatedAt" = CURRENT_TIMESTAMP WHERE "driverId" = $1`,
          [user.id]
        );
      }

      const updated = await this.repo.updateRole(dto.userId, targetRole);
      return ok(this.mapToDTO(updated));
    } catch (err: any) {
      return fail(`Failed to update user role: ${err.message}`, 500);
    }
  }

  async updateUserBusPass(dto: UpdateUserBusDTO): Promise<ServiceResult<UserDTO>> {
    console.log(`⚙️ [Service: UsersService] Updating bus assignment for '${dto.userId}' -> '${dto.busNumber || "None"}'`);
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(dto.userId);
      const user = isUuid ? await this.repo.findById(dto.userId) : await this.repo.findByEmail(dto.userId);

      if (!user) {
        console.warn(`⚠️ [Service: UsersService] User '${dto.userId}' not found for bus update`);
        return fail(`User '${dto.userId}' not found in database`, 404, "NOT_FOUND");
      }

      const updated = await withTransaction(async (client) => {
        // If user is a DRIVER, synchronize Bus table atomically inside a transaction!
        if (user.role === "DRIVER") {
          await client.query(
            `UPDATE "Bus" SET "driverId" = NULL, "driverName" = NULL, "updatedAt" = CURRENT_TIMESTAMP WHERE "driverId" = $1`,
            [user.id]
          );

          if (dto.busNumber) {
            await client.query(
              `UPDATE "Bus" SET "driverId" = $1, "driverName" = $2, "updatedAt" = CURRENT_TIMESTAMP WHERE "busNumber" = $3`,
              [user.id, user.name, dto.busNumber]
            );
          }
        }

        const userUpdateRes = await client.query(
          `UPDATE "User" SET "busNumber" = $2 WHERE "id" = $1 RETURNING *`,
          [user.id, dto.busNumber || null]
        );
        return userUpdateRes.rows[0];
      });

      console.log(`✅ [Service: UsersService] Successfully updated database: User '${user.name}' -> Bus '${updated.busNumber || "None"}'`);
      return ok(this.mapToDTO(updated));
    } catch (err: any) {
      console.error(`❌ [Service: UsersService] Error updating bus assignment:`, err.message);
      return fail(`Failed to update bus pass in database: ${err.message}`, 500);
    }
  }

  async deleteUser(userId: string): Promise<ServiceResult<{ deleted: boolean }>> {
    console.log(`⚙️ [Service: UsersService] Deleting user: ${userId}`);
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId);
      const user = isUuid ? await this.repo.findById(userId) : await this.repo.findByEmail(userId);

      if (user && user.role === "DRIVER") {
        await query(
          `UPDATE "Bus" SET "driverId" = NULL, "driverName" = NULL, "updatedAt" = CURRENT_TIMESTAMP WHERE "driverId" = $1`,
          [user.id]
        );
      }

      await this.repo.delete(user ? user.id : userId);
      return ok({ deleted: true });
    } catch (err: any) {
      return fail(`Failed to delete user: ${err.message}`, 500);
    }
  }
}

export const usersService = new UsersService();
