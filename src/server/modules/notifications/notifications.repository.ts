import { prisma } from "@/server/db";
import type { CreateNotificationDTO } from "./notifications.types";

/**
 * SQL Data Access Layer for Notifications and Broadcast Alerts.
 */
export class NotificationsRepository {
  async findAll() {
    console.log("🗄️ [SQL DB: NotificationsRepository] Querying SELECT * FROM Notification ORDER BY createdAt DESC");
    return prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    console.log(`🗄️ [SQL DB: NotificationsRepository] Querying SELECT * FROM Notification WHERE id = '${id}'`);
    return prisma.notification.findUnique({
      where: { id },
    });
  }

  async create(data: CreateNotificationDTO) {
    console.log(`🗄️ [SQL DB: NotificationsRepository] Inserting Notification: '${data.title}'`);
    return prisma.notification.create({
      data: {
        title: data.title,
        message: data.message,
      },
    });
  }

  async delete(id: string) {
    console.log(`🗄️ [SQL DB: NotificationsRepository] Deleting Notification: '${id}'`);
    return prisma.notification.delete({
      where: { id },
    });
  }
}

export const notificationsRepository = new NotificationsRepository();
