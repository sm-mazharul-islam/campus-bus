import { notificationsService, NotificationsService } from "./notifications.service";
import type { CreateNotificationDTO } from "./notifications.types";

/**
 * Controller for Notifications endpoints and Server Actions.
 */
export class NotificationsController {
  constructor(private service: NotificationsService = notificationsService) {}

  async getAllNotifications() {
    console.log("🎮 [Controller: NotificationsController] Handling getAllNotifications request");
    const result = await this.service.getAllNotifications();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }

  async createNotification(dto: CreateNotificationDTO) {
    console.log(`🎮 [Controller: NotificationsController] Handling createNotification('${dto.title}')`);
    const result = await this.service.createNotification(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, notification: result.data };
  }

  async deleteNotification(id: string) {
    console.log(`🎮 [Controller: NotificationsController] Handling deleteNotification('${id}')`);
    const result = await this.service.deleteNotification(id);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true };
  }
}

export const notificationsController = new NotificationsController();
