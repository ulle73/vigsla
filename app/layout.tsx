import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Bröllopsplattform",
    template: "%s | Bröllopsplattform",
  },
  description:
    "AI-driven bröllopsplattform för svenska par som planerar själva.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <body>{children}</body>
    </html>
  );
}
