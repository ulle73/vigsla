import Link from "next/link";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-white/95">
        <nav className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-6">
          <Link className="font-semibold" href="/">
            Vigsla
          </Link>
          <div className="hidden gap-5 text-sm md:flex">
            <Link href="/verktyg/brollopsbudget">Budget</Link>
            <Link href="/verktyg/vigselprogram-generator">Vigselprogram</Link>
            <Link href="/marknadsplats">Leverantörer</Link>
          </div>
          <Link className="button-primary min-h-10 px-4" href="/login">
            Logga in
          </Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
