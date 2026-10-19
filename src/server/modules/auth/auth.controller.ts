import { authService, AuthService } from "./auth.service";
import type { RegisterUserDTO, AuthCredentialsDTO } from "./auth.types";

/**
 * Controller for Authentication & Registration endpoints and Server Actions.
 */
export class AuthController {
  constructor(private service: AuthService = authService) {}

  async authenticate(creds: AuthCredentialsDTO) {
    console.log(`🎮 [Controller: AuthController] Handling authenticate request for '${creds.email}'`);
    const result = await this.service.authenticate(creds);
    if (!result.success) return null;
    return result.data;
  }

  async register(dto: RegisterUserDTO) {
    console.log(`🎮 [Controller: AuthController] Handling register request for '${dto.email}'`);
    const result = await this.service.register(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, role: result.data.role, userId: result.data.userId };
  }
}

export const authController = new AuthController();
