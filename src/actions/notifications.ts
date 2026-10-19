"use server";

import { notificationsController } from "@/server/modules/notifications";
export type { NotificationDTO as NotificationData } from "@/server/modules/notifications";

/**
 * Server Action: Get all notifications dynamically from the SQL database.
 */
export async function getNotifications() {
  return notificationsController.getAllNotifications();
}

/**
 * Server Action: Create notification / broadcast alert.
 */
export async function createNotification(title: string, message: string) {
  return notificationsController.createNotification({ title, message });
}

/**
 * Server Action: Delete notification.
 */
export async function deleteNotification(id: string) {
  return notificationsController.deleteNotification(id);
}
