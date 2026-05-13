import Link from "next/link";

const modules = [
  ["oversikt", "Översikt"],
  ["budget", "Budget"],
  ["gaster", "Gäster"],
  ["bordsplacering", "Bordsplacering"],
  ["checklista", "Checklista"],
  ["korschema", "Körschema"],
  ["dokument", "Dokument"],
  ["leverantorer", "Leverantörer"],
  ["billing", "Betalning"],
  ["installningar/medarbetare", "Medarbetare"],
] as const;

export function WeddingNav({ weddingId }: { weddingId: string }) {
  return (
    <nav className="flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3 text-sm">
      {modules.map(([path, label]) => (
        <Link
          className="min-h-9 whitespace-nowrap rounded-md px-3 py-2 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
          href={`/app/${weddingId}/${path}`}
          key={path}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
