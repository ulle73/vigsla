"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { signIn } from "@/auth";

const loginSchema = z.object({
  email: z.string().trim().email(),
  callbackUrl: z.string().optional(),
});

export async function signInWithEmailAction(formData: FormData) {
  const result = loginSchema.safeParse({
    email: formData.get("email"),
    callbackUrl: formData.get("callbackUrl"),
  });

  if (!result.success) {
    redirect("/login?error=validation");
  }

  await signIn("resend", {
    email: result.data.email,
    redirectTo: result.data.callbackUrl || "/login/verify",
  });
}
