"use server";

import { usersController } from "@/server/modules/users";
import type { CreateUserDTO } from "@/server/modules/users";
export type { UserDTO as UserData, CreateUserDTO } from "@/server/modules/users";

/**
 * Server Action: Get all registered users dynamically from the SQL database.
 */
export async function getUsers() {
  return usersController.getAllUsers();
}

/**
 * Server Action: Get all registered drivers dynamically from SQL database.
 */
export async function getDrivers() {
  return usersController.getDrivers();
}

/**
 * Server Action: Get user by ID.
 */
export async function getUserById(userId: string) {
  return usersController.getUserById(userId);
}

/**
 * Server Action: Create a new user (Student, Driver, or Admin).
 */
export async function createUser(data: CreateUserDTO) {
  return usersController.createUser(data);
}

/**
 * Server Action: Update user role.
 */
export async function updateUserRole(userId: string, role: string) {
  return usersController.updateUserRole({ userId, role });
}

/**
 * Server Action: Update user assigned bus pass.
 */
export async function updateUserBus(userId: string, busNumber: string | null) {
  return usersController.updateUserBusPass({ userId, busNumber });
}

/**
 * Server Action: Delete user from database.
 */
export async function deleteUser(userId: string) {
  return usersController.deleteUser(userId);
}
