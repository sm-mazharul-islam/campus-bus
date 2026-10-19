import { usersService, UsersService } from "./users.service";
import type { CreateUserDTO, UpdateUserRoleDTO, UpdateUserBusDTO } from "./users.types";

/**
 * Controller for User Management endpoints and Server Actions.
 */
export class UsersController {
  constructor(private service: UsersService = usersService) {}

  async getAllUsers() {
    console.log("🎮 [Controller: UsersController] Handling getAllUsers request");
    const result = await this.service.getAllUsers();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }

  async getDrivers() {
    console.log("🎮 [Controller: UsersController] Handling getDrivers request");
    const result = await this.service.getDrivers();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }

  async getUserById(userId: string) {
    console.log(`🎮 [Controller: UsersController] Handling getUserById('${userId}')`);
    const result = await this.service.getUserById(userId);
    if (!result.success) return null;
    return result.data;
  }

  async createUser(dto: CreateUserDTO) {
    console.log(`🎮 [Controller: UsersController] Handling createUser('${dto.email}', '${dto.role}')`);
    const result = await this.service.createUser(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, user: result.data };
  }

  async updateUserRole(dto: UpdateUserRoleDTO) {
    console.log(`🎮 [Controller: UsersController] Handling updateUserRole('${dto.userId}', '${dto.role}')`);
    const result = await this.service.updateUserRole(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, user: result.data };
  }

  async updateUserBusPass(dto: UpdateUserBusDTO) {
    console.log(`🎮 [Controller: UsersController] Handling updateUserBusPass('${dto.userId}', '${dto.busNumber}')`);
    const result = await this.service.updateUserBusPass(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, user: result.data };
  }

  async deleteUser(userId: string) {
    console.log(`🎮 [Controller: UsersController] Handling deleteUser('${userId}')`);
    const result = await this.service.deleteUser(userId);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true };
  }
}

export const usersController = new UsersController();
