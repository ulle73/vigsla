import { Resend } from "resend";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendEmail({ to, subject, html, text }: SendEmailInput) {
  if (!resend) {
    throw new Error("RESEND_API_KEY saknas");
  }

  return resend.emails.send({
    from:
      process.env.EMAIL_FROM ??
      "Bröllopsplattform <onboarding@resend.dev>",
    to,
    subject,
    html,
    text,
  });
}
