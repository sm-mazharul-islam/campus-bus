import { prisma } from "@/server/db";
import type { RegisterUserDTO } from "./auth.types";

/**
 * SQL Data Access Layer for User Authentication.
 */
export class AuthRepository {
  async findByEmail(email: string) {
    console.log(`🗄️ [SQL DB: AuthRepository] Querying SELECT * FROM User WHERE email = '${email}'`);
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async findByStudentId(studentId: string) {
    console.log(`🗄️ [SQL DB: AuthRepository] Querying SELECT * FROM User WHERE studentId = '${studentId}'`);
    return prisma.user.findUnique({
      where: { studentId },
    });
  }

  async createUser(data: RegisterUserDTO) {
    console.log(`🗄️ [SQL DB: AuthRepository] Inserting new User '${data.email}' (Role: ${data.role})`);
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
}

export const authRepository = new AuthRepository();
