import { authRepository, AuthRepository } from "./auth.repository";
import type { RegisterUserDTO, AuthCredentialsDTO, AuthUserSessionDTO } from "./auth.types";
import { ok, fail, ServiceResult } from "@/server/common";

/**
 * Business Logic Service for User Authentication and Account Registration.
 */
export class AuthService {
  constructor(private repo: AuthRepository = authRepository) {}

  async authenticate(creds: AuthCredentialsDTO): Promise<ServiceResult<AuthUserSessionDTO>> {
    console.log(`⚙️ [Service: AuthService] Authenticating credentials for: ${creds.email}`);
    if (!creds.email || !creds.password) {
      return fail("Email and password are required", 400);
    }

    const email = creds.email.toLowerCase().trim();

    try {
      const user = await this.repo.findByEmail(email);
      if (!user) {
        console.warn(`⚠️ [Service: AuthService] User not found for email: ${email}`);
        return fail("Invalid email or password", 401, "UNAUTHORIZED");
      }

      if (user.password !== creds.password) {
        console.warn(`⚠️ [Service: AuthService] Password mismatch for: ${email}`);
        return fail("Invalid email or password", 401, "UNAUTHORIZED");
      }

      console.log(`✅ [Service: AuthService] Successful authentication for: ${email} (${user.role})`);
      const sessionUser: AuthUserSessionDTO = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        department: user.department,
        batch: user.batch,
        phone: user.phone,
        busNumber: user.busNumber,
        profileImage: user.profileImage,
      };

      return ok(sessionUser);
    } catch (err: any) {
      console.error("❌ [Service: AuthService] Error during authenticate:", err.message);
      return fail(`Authentication service error: ${err.message}`, 500);
    }
  }

  async register(dto: RegisterUserDTO): Promise<ServiceResult<{ role: string; userId: string }>> {
    const { name, email, password, role, studentId } = dto;
    console.log(`⚙️ [Service: AuthService] Processing new account registration for: ${email} (${role})`);

    if (!name || !email || !password || !role) {
      return fail("Please fill in all required fields", 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (role === "STUDENT") {
      if (!studentId || studentId.length !== 12 || !/^\d+$/.test(studentId)) {
        console.warn(`⚠️ [Service: AuthService] Invalid Student ID format: ${studentId}`);
        return fail("Student ID must be exactly 12 numeric digits", 400);
      }
    }

    try {
      // Check unique email
      const existingEmail = await this.repo.findByEmail(normalizedEmail);
      if (existingEmail) {
        console.warn(`⚠️ [Service: AuthService] Email already registered: ${normalizedEmail}`);
        return fail("An account with this email address already exists", 409, "CONFLICT");
      }

      // Check unique student ID if provided
      if (studentId) {
        const existingStudent = await this.repo.findByStudentId(studentId);
        if (existingStudent) {
          console.warn(`⚠️ [Service: AuthService] Student ID already registered: ${studentId}`);
          return fail("An account with this Student ID already exists", 409, "CONFLICT");
        }
      }

      const newUser = await this.repo.createUser({
        ...dto,
        email: normalizedEmail,
      });

      console.log(`✅ [Service: AuthService] Successfully registered user: ${newUser.id} (${newUser.email})`);
      return ok({ role: newUser.role, userId: newUser.id }, 201);
    } catch (err: any) {
      console.error("❌ [Service: AuthService] Registration error:", err.message);
      return fail(`Registration failed: ${err.message}`, 500);
    }
  }
}

export const authService = new AuthService();
