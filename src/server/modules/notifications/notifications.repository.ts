import { query } from "@/lib/db";
import type { CreateNotificationDTO, NotificationDTO } from "./notifications.types";

/**
 * SQL Data Access Layer for Notifications and Broadcast Alerts (PostgreSQL Raw SQL via `pg`).
 */
export class NotificationsRepository {
  async findAll(): Promise<NotificationDTO[]> {
    console.log("🗄️ [SQL DB: NotificationsRepository] Querying SELECT * FROM \"Notification\" ORDER BY \"createdAt\" DESC");
    // SELECT Operation: Retrieve all notifications sorted newest-first.
    const result = await query<NotificationDTO>(`SELECT * FROM "Notification" ORDER BY "createdAt" DESC`);
    return result.rows;
  }

  async findById(id: string): Promise<NotificationDTO | null> {
    console.log(`🗄️ [SQL DB: NotificationsRepository] Querying SELECT * FROM "Notification" WHERE "id" = $1`);
    // SELECT Operation: Retrieve a single notification by UUID id.
    const result = await query<NotificationDTO>(`SELECT * FROM "Notification" WHERE "id" = $1 LIMIT 1`, [id]);
    return result.rows[0] ?? null;
  }

  async create(data: CreateNotificationDTO): Promise<NotificationDTO> {
    console.log(`🗄️ [SQL DB: NotificationsRepository] Inserting Notification: '${data.title}'`);
    // INSERT Operation: Inserts a new announcement into the Notification table.
    const result = await query<NotificationDTO>(
      `
      INSERT INTO "Notification" ("id", "title", "message")
      VALUES (gen_random_uuid()::text, $1, $2)
      RETURNING *
      `,
      [data.title, data.message]
    );
    return result.rows[0];
  }

  async delete(id: string): Promise<NotificationDTO> {
    console.log(`🗄️ [SQL DB: NotificationsRepository] Deleting Notification: '${id}'`);
    // DELETE Operation: Deletes a single notification matching the exact UUID id.
    const result = await query<NotificationDTO>(`DELETE FROM "Notification" WHERE "id" = $1 RETURNING *`, [id]);
    if (!result.rows[0]) {
      throw new Error(`Notification '${id}' not found`);
    }
    return result.rows[0];
  }
}

export const notificationsRepository = new NotificationsRepository();
