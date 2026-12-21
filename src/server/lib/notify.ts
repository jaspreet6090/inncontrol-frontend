import type { Types } from "mongoose";
import { Notification } from "../models";

/**
 * Records an in-app notification (bell icon). Never throws: a failed notification must not
 * fail the action that triggered it. Types seen in the original data: assignment, dues, payment.
 */
export async function notify(n: {
  propertyId: Types.ObjectId | string;
  title: string;
  message: string;
  type?: "assignment" | "dues" | "payment" | "expense" | "general" | string;
  tenantId?: Types.ObjectId | string | null;
}) {
  try {
    await Notification.create({ type: "general", tenantId: null, ...n, read: false, createdAt: new Date() });
  } catch (err) {
    console.error("[notify] failed", err);
  }
}
