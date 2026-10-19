"use server";

import { authController } from "@/server/modules/auth";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
export type { AuthUserSessionDTO as UserSession } from "@/server/modules/auth";

/**
 * Server Action: Register a new user dynamically in the SQL database.
 */
export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
  role: string;
  studentId?: string;
  department?: string;
  batch?: string;
  phone?: string;
  busNumber?: string;
}) {
  return authController.register(data);
}

/**
 * Server Action: Logout user.
 */
export async function logoutUser() {
  return { success: true };
}

/**
 * Server Action: Retrieve current authenticated session.
 */
export async function getCurrentUser() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return null;
    }

    // Query SQL database directly so updates to role, bus assignment, etc. are always 100% fresh!
    let liveUser = null;
    try {
      const { usersRepository } = await import("@/server/modules/users/users.repository");
      if (session.user.id) {
        liveUser = await usersRepository.findById(session.user.id);
      }
      if (!liveUser && session.user.email) {
        liveUser = await usersRepository.findByEmail(session.user.email);
      }
    } catch (dbErr: any) {
      console.warn("Could not query live user from database, falling back to session:", dbErr.message);
    }

    if (liveUser) {
      return {
        id: liveUser.id,
        name: liveUser.name,
        email: liveUser.email,
        role: liveUser.role,
        studentId: liveUser.studentId,
        department: liveUser.department,
        batch: liveUser.batch,
        phone: liveUser.phone,
        busNumber: liveUser.busNumber,
      };
    }

    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
      studentId: session.user.studentId,
      department: session.user.department,
      batch: session.user.batch,
      phone: session.user.phone,
      busNumber: session.user.busNumber,
    };
  } catch (e: any) {
    console.error("Failed to get NextAuth session:", e.message);
    return null;
  }
}
