import { notificationsRepository, NotificationsRepository } from "./notifications.repository";
import type { NotificationDTO, CreateNotificationDTO } from "./notifications.types";
import { ok, fail, ServiceResult } from "@/server/common";

/**
 * Business Logic Service for System Notifications & Fleet Alerts.
 */
export class NotificationsService {
  constructor(private repo: NotificationsRepository = notificationsRepository) {}

  async getAllNotifications(): Promise<ServiceResult<NotificationDTO[]>> {
    console.log("⚙️ [Service: NotificationsService] Fetching all notifications...");
    try {
      const records = await this.repo.findAll();
      console.log(`⚙️ [Service: NotificationsService] Successfully fetched ${records.length} notifications.`);
      return ok(records);
    } catch (err: any) {
      console.error("❌ [Service: NotificationsService] Error in getAllNotifications:", err.message);
      return fail(`Failed to fetch notifications: ${err.message}`, 500);
    }
  }

  async createNotification(dto: CreateNotificationDTO): Promise<ServiceResult<NotificationDTO>> {
    console.log(`⚙️ [Service: NotificationsService] Broadcasting notification: '${dto.title}'`);
    if (!dto.title || !dto.title.trim()) {
      return fail("Notification title is required", 400);
    }
    if (!dto.message || !dto.message.trim()) {
      return fail("Notification message is required", 400);
    }

    try {
      const created = await this.repo.create(dto);
      return ok(created, 201);
    } catch (err: any) {
      return fail(`Failed to broadcast notification: ${err.message}`, 500);
    }
  }

  async deleteNotification(id: string): Promise<ServiceResult<{ deleted: boolean }>> {
    console.log(`⚙️ [Service: NotificationsService] Deleting notification: '${id}'`);
    try {
      await this.repo.delete(id);
      return ok({ deleted: true });
    } catch (err: any) {
      return fail(`Failed to delete notification: ${err.message}`, 500);
    }
  }
}

export const notificationsService = new NotificationsService();
