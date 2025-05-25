type NotificationType =
  | "assignment"
  | "payment"
  | "info"
  | "dues"
  | "notice"
  | "critical"
  | "system";

type TNotification = {
  _id: string;
  title: string;
  message?: string;
  type: NotificationType;
  propertyId: string;
  tenantId?: string;
  createdAt?: Date;
  read?: boolean;
};
