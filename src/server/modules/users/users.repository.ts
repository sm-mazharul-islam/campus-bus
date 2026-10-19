import { prisma } from "@/server/db";
import type { CreateUserDTO } from "./users.types";

/**
 * SQL Data Access Layer for Users and Directory.
 */
export class UsersRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM User ORDER BY createdAt DESC");
    return prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM User WHERE id = '${id}'`);
    return prisma.user.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM User WHERE email = '${email}'`);
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async findByStudentId(studentId: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM User WHERE studentId = '${studentId}'`);
    return prisma.user.findUnique({
      where: { studentId },
    });
  }

  async create(data: CreateUserDTO) {
    console.log(`🗄️ [SQL DB: UsersRepository] Inserting new User '${data.email}' (Role: ${data.role})`);
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        studentId: data.studentId || null,
        department: data.department || null,
        batch: data.batch || null,
        phone: data.phone || null,
        busNumber: data.busNumber || null,
      },
    });
  }

  async findDrivers() {
    console.log("🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM User WHERE role = 'DRIVER'");
    return prisma.user.findMany({
      where: { role: "DRIVER" },
      orderBy: { name: "asc" },
    });
  }

  async updateRole(idOrEmail: string, role: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Updating User '${idOrEmail}' role to '${role}'`);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrEmail);
    if (isUuid) {
      return prisma.user.update({
        where: { id: idOrEmail },
        data: { role },
      });
    }
    return prisma.user.update({
      where: { email: idOrEmail.toLowerCase().trim() },
      data: { role },
    });
  }

  async updateBusNumber(idOrEmail: string, busNumber: string | null) {
    console.log(`🗄️ [SQL DB: UsersRepository] Updating User '${idOrEmail}' bus pass to '${busNumber || 'None'}'`);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrEmail);
    if (isUuid) {
      return prisma.user.update({
        where: { id: idOrEmail },
        data: { busNumber },
      });
    }
    return prisma.user.update({
      where: { email: idOrEmail.toLowerCase().trim() },
      data: { busNumber },
    });
  }

  async update(id: string, data: Partial<CreateUserDTO>) {
    console.log(`🗄️ [SQL DB: UsersRepository] Updating User '${id}' fields`);
    return prisma.user.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.email ? { email: data.email.toLowerCase().trim() } : {}),
        ...(data.role ? { role: data.role } : {}),
        ...(data.studentId !== undefined ? { studentId: data.studentId } : {}),
        ...(data.department !== undefined ? { department: data.department } : {}),
        ...(data.batch !== undefined ? { batch: data.batch } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.busNumber !== undefined ? { busNumber: data.busNumber } : {}),
      },
    });
  }

  async delete(id: string) {
    console.log(`🗄️ [SQL DB: UsersRepository] Deleting User '${id}'`);
    return prisma.user.delete({
      where: { id },
    });
  }
}

export const usersRepository = new UsersRepository();
