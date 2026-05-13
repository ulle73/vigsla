import Link from "next/link";
import { signOut } from "@/auth";

const navItems = [
  { href: "/app", label: "Översikt" },
  { href: "/onboarding", label: "Onboarding" },
];

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  async function logoutAction() {
    "use server";

    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-white/80">
        <nav className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-6">
          <Link className="font-semibold" href="/app">
            Bröllopsplattform
          </Link>
          <div className="flex gap-4 text-sm">
            {navItems.map((item) => (
              <Link href={item.href} key={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
          <form action={logoutAction}>
            <button className="text-sm font-medium" type="submit">
              Logga ut
            </button>
          </form>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
