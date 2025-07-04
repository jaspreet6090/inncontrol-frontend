import { z } from "zod";

export const templateSchema = z.object({
  title: z
    .string()
    .min(4, { message: "Title is required and must be at least 4 characters" }),
  message: z.string().min(20, {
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

export const leadSchema = z.object({
  name: z
    .string()
    .min(2, "Name is required")
    .max(50, "Name must be at most 50 characters"),
  phoneNumber: z
    .string()
    .min(10, "Phone number is required")
    .max(10, "Phone number must be 10 digits")
    .regex(/^\d+$/, "Phone number must be numeric"),
  email: z.string().email(),
  dob: z.date(),
  note: z.string().max(300).optional(),
});

export type TLeadSchema = z.infer<typeof leadSchema>;
