import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

import { createDocumentAction } from "../actions";

interface DocumentsPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function DocumentsPage({ params }: DocumentsPageProps) {
  const { weddingId } = await params;
  await requireWeddingAccess(weddingId, { resource: "documents" });
  const documents = await db.document.findMany({
    where: { weddingId, deletedAt: null },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });
  const createAction = createDocumentAction.bind(null, weddingId);

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">Dokument</p>
        <h1 className="mt-2 text-3xl font-semibold">
          {documents.length} dokument
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-4">
          {documents.length === 0 ? (
            <EmptyState
              description="Skapa första utkastet till inbjudan, vigselprogram eller välkomstbrev. Varje dokument sparas med version så ni kan fortsätta iterera."
              title="Inga dokument är skapade"
            />
          ) : (
            documents.map((document) => {
              const version = document.versions[0];
              const content =
                version?.content &&
                typeof version.content === "object" &&
                !Array.isArray(version.content)
                  ? version.content
                  : {};
              return (
                <Card key={document.id}>
                  <CardHeader>
                    <div className="flex flex-wrap justify-between gap-3">
                      <CardTitle>{document.title}</CardTitle>
                      <span className="text-sm text-[var(--muted-foreground)]">
                        {document.docType.toLowerCase()}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-[var(--muted-foreground)]">
                      {"body" in content && typeof content.body === "string"
                        ? content.body
                        : "Dokumentet saknar innehåll."}
                    </p>
                    {version ? (
                      <p className="mt-4 text-sm">
                        Version {version.versionNumber} ·{" "}
                        {formatDateTime(version.createdAt)}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Nytt dokument</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createAction} className="grid gap-3">
              <select className="field" name="docType">
                <option value="INVITATION">Inbjudan</option>
                <option value="CEREMONY_PROGRAM">Vigselprogram</option>
                <option value="WELCOME_LETTER">Välkomstbrev</option>
              </select>
              <input
                className="field"
                name="title"
                placeholder="Titel"
                required
              />
              <input
                className="field"
                name="tone"
                placeholder="Ton, exempel: varm och formell"
              />
              <textarea
                className="field min-h-32"
                name="body"
                placeholder="Textutkast eller instruktion"
              />
              <SubmitButton pendingLabel="Skapar dokument...">
                Skapa dokument
              </SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
