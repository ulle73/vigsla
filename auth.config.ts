import Resend from "next-auth/providers/resend";
import type { NextAuthConfig } from "next-auth";

export default {
  pages: {
    signIn: "/login",
    verifyRequest: "/login/verify",
  },
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from:
        process.env.EMAIL_FROM ??
        "Bröllopsplattform <onboarding@resend.dev>",
    }),
  ],
} satisfies NextAuthConfig;
