import { z } from "zod";
import { ROLES } from "@/lib/permissions";

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().max(120).pipe(z.email("Enter a valid email address")),
  displayName: z.string().trim().min(2, "Enter a name").max(80),
  role: z.enum(ROLES),
});
export type InviteInput = z.infer<typeof inviteSchema>;

export const roleSchema = z.enum(ROLES);
