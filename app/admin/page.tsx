import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user?.isStaff) {
    redirect("/app");
  }

  const [users, weddings, aiGenerations, invitations] = await Promise.all([
    db.user.count({ where: { deletedAt: null } }),
    db.wedding.count({ where: { deletedAt: null } }),
    db.aIGeneration.count(),
    db.invitation.count(),
  ]);

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10">
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">Admin</p>
        <h1 className="mt-2 text-3xl font-semibold">Vigsla drift</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Metric title="Användare" value={users} />
        <Metric title="Bröllop" value={weddings} />
        <Metric title="AI-loggar" value={aiGenerations} />
        <Metric title="Inbjudningar" value={invitations} />
      </div>
    </main>
  );
}

function Metric({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
