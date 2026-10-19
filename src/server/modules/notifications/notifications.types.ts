export interface NotificationDTO {
  id: string;
  title: string;
  message: string;
  createdAt: Date;
}

export interface CreateNotificationDTO {
  title: string;
  message: string;
}
