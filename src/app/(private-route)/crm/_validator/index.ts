import { z } from "zod";

export const templateSchema = z.object({
  title: z
    .string()
    .min(4, { message: "Title is required and must be at least 4 characters" }),
  message: z
    .string()
    .min(20, {
      message: "Message is required and must be at least 20 characters",
    }),
  expiresAt: z.date(),
});

export type Template = z.infer<typeof templateSchema>;

export const selectTenantsSchema = z.object({
  recipientType: z.enum(["all", "selected"]),
  recipientIds: z.array(z.string()).optional(),
});

export type SelectTenants = z.infer<typeof selectTenantsSchema>;
