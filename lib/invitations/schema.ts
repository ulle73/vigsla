import { MemberRole } from "@prisma/client";
import { z } from "zod";

export const invitationInputSchema = z.object({
  email: z.string().trim().email("Ange en giltig e-postadress.").toLowerCase(),
  proposedName: z
    .preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().trim().min(1).optional(),
    )
    .optional(),
  role: z.nativeEnum(MemberRole),
});

export type InvitationInput = z.infer<typeof invitationInputSchema>;
