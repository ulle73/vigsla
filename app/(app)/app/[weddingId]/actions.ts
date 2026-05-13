"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type {
  DocType,
  EventAudience,
  TableShape,
  VendorCategory,
  VendorStatus,
} from "@prisma/client";

import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";
import { onboardingCompletionSchema } from "@/lib/onboarding/schema";
import {
  generateBudgetPlan,
  generateChecklistPlan,
  generateTimelinePlan,
} from "@/lib/planning/generators";
import { parseGuestImportRows } from "@/lib/guests/import";

export async function completeOnboardingAction(
  weddingId: string,
  formData: FormData,
) {
  const access = await requireWeddingAccess(weddingId, {
    resource: "wedding",
    action: "update",
  });

  const input = onboardingCompletionSchema.parse({
    guestCountEstimate: formData.get("guestCountEstimate"),
    venueName: formData.get("venueName"),
    city: formData.get("city"),
    budgetTotalSek: formData.get("budgetTotalSek"),
    priorities: formData.getAll("priorities"),
    styleTags: formData.get("styleTags"),
    language: "sv",
  });

  const budgetPlan = generateBudgetPlan({
    budgetTotalCents: input.budgetTotalCents,
    guestCount: input.guestCountEstimate,
    priorities: input.priorities,
    styleTags: input.styleTags,
  });
  const checklist = generateChecklistPlan({
    weddingDate: access.wedding.weddingDate,
    guestCount: input.guestCountEstimate,
    venueName: input.venueName,
  });
  const timeline = generateTimelinePlan({
    weddingDate: access.wedding.weddingDate,
    venueName: input.venueName,
  });

  await db.$transaction(async (tx) => {
    await tx.wedding.update({
      where: { id: weddingId },
      data: {
        venueName: input.venueName,
        venueAddress: input.city,
        guestCountEstimate: input.guestCountEstimate,
        budgetTotalCents: input.budgetTotalCents,
        language: input.language,
        styleTags: input.styleTags,
        onboardingCompletedAt: new Date(),
      },
    });

    const [budgetCount, taskCount, timelineCount] = await Promise.all([
      tx.budgetCategory.count({ where: { weddingId } }),
      tx.task.count({ where: { weddingId, deletedAt: null } }),
      tx.timelineEvent.count({ where: { weddingId } }),
    ]);

    if (budgetCount === 0) {
      for (const category of budgetPlan.categories) {
        await tx.budgetCategory.create({
          data: {
            weddingId,
            name: category.name,
            plannedCents: category.plannedCents,
            rationale: category.rationale,
            sortOrder: category.sortOrder,
            items: {
              create: category.items.map((item) => ({
                label: item.label,
                plannedCents: item.plannedCents,
                notes: item.notes,
              })),
            },
          },
        });
      }
    }

    if (taskCount === 0) {
      await tx.task.createMany({
        data: checklist.map((task) => ({
          weddingId,
          title: task.title,
          description: task.description,
          category: task.category,
          priority: task.priority,
          weeksBefore: task.weeksBefore,
        })),
      });
    }

    if (timelineCount === 0) {
      await tx.timelineEvent.createMany({
        data: timeline.map((event) => ({
          weddingId,
          label: event.label,
          description: event.description,
          startsAt: event.startsAt,
          durationMin: event.durationMin,
          audience: event.audience,
          location: event.location,
          sortOrder: event.sortOrder,
        })),
      });
    }
  });

  revalidateWedding(weddingId);
  redirect(`/app/${weddingId}/oversikt`);
}

export async function seedBudgetAction(weddingId: string) {
  const { wedding } = await requireWeddingAccess(weddingId, {
    resource: "budget",
    action: "create",
  });

  const plan = generateBudgetPlan({
    budgetTotalCents: wedding.budgetTotalCents || 100_000_00,
    guestCount: wedding.guestCountEstimate || 80,
    priorities: [],
    styleTags: readStringArray(wedding.styleTags),
  });

  await db.$transaction(async (tx) => {
    const count = await tx.budgetCategory.count({ where: { weddingId } });
    if (count > 0) {
      return;
    }

    for (const category of plan.categories) {
      await tx.budgetCategory.create({
        data: {
          weddingId,
          name: category.name,
          plannedCents: category.plannedCents,
          rationale: category.rationale,
          sortOrder: category.sortOrder,
          items: {
            create: category.items.map((item) => ({
              label: item.label,
              plannedCents: item.plannedCents,
            })),
          },
        },
      });
    }
  });

  revalidateWedding(weddingId);
}

export async function addBudgetItemAction(
  weddingId: string,
  formData: FormData,
) {
  await requireWeddingAccess(weddingId, {
    resource: "budget",
    action: "create",
  });

  const categoryId = requireString(formData.get("categoryId"));
  const label = requireString(formData.get("label"));
  const plannedCents = sekToCents(formData.get("plannedSek"));

  await db.budgetItem.create({
    data: {
      categoryId,
      label,
      plannedCents,
    },
  });

  revalidateWedding(weddingId);
}

export async function addHouseholdAction(
  weddingId: string,
  formData: FormData,
) {
  await requireWeddingAccess(weddingId, {
    resource: "guests",
    action: "create",
  });

  const displayName = requireString(formData.get("displayName"));
  const firstName = requireString(formData.get("firstName"));
  const lastName = optionalString(formData.get("lastName"));
  const primaryEmail = optionalString(formData.get("primaryEmail"));
  const dietaryNotes = optionalString(formData.get("dietaryNotes"));

  await db.household.create({
    data: {
      weddingId,
      displayName,
      primaryEmail,
      rsvpToken: crypto.randomUUID(),
      guests: {
        create: {
          firstName,
          lastName,
          dietaryNotes,
        },
      },
    },
  });

  revalidateWedding(weddingId);
}

export async function importGuestsAction(
  weddingId: string,
  formData: FormData,
) {
  await requireWeddingAccess(weddingId, {
    resource: "guests",
    action: "create",
  });

  const rows = parseGuestImportRows(await readGuestImportSource(formData));

  await db.$transaction(
    rows.map(({ household, firstName, lastName, email, dietaryNotes }) =>
      db.household.create({
        data: {
          weddingId,
          displayName: household || firstName || "Gäst",
          primaryEmail: email || undefined,
          rsvpToken: crypto.randomUUID(),
          guests: {
            create: {
              firstName: firstName || household || "Gäst",
              lastName: lastName || undefined,
              dietaryNotes: dietaryNotes || undefined,
            },
          },
        },
      }),
    ),
  );

  revalidateWedding(weddingId);
}

export async function addTaskAction(weddingId: string, formData: FormData) {
  await requireWeddingAccess(weddingId, {
    resource: "tasks",
    action: "create",
  });

  await db.task.create({
    data: {
      weddingId,
      title: requireString(formData.get("title")),
      description: optionalString(formData.get("description")),
      category: optionalString(formData.get("category")),
      weeksBefore: optionalNumber(formData.get("weeksBefore")),
      priority: "NORMAL",
    },
  });

  revalidateWedding(weddingId);
}

export async function toggleTaskAction(weddingId: string, formData: FormData) {
  await requireWeddingAccess(weddingId, {
    resource: "tasks",
    action: "update",
  });

  const taskId = requireString(formData.get("taskId"));
  const task = await db.task.findFirstOrThrow({
    where: { id: taskId, weddingId },
    select: { status: true },
  });

  const isDone = task.status === "DONE";
  await db.task.update({
    where: { id: taskId },
    data: {
      status: isDone ? "TODO" : "DONE",
      completedAt: isDone ? null : new Date(),
    },
  });

  revalidateWedding(weddingId);
}

export async function addTimelineEventAction(
  weddingId: string,
  formData: FormData,
) {
  await requireWeddingAccess(weddingId, {
    resource: "timeline",
    action: "create",
  });

  await db.timelineEvent.create({
    data: {
      weddingId,
      label: requireString(formData.get("label")),
      description: optionalString(formData.get("description")),
      startsAt: new Date(requireString(formData.get("startsAt"))),
      durationMin: optionalNumber(formData.get("durationMin")) ?? 30,
      audience: readEnum<EventAudience>(formData.get("audience"), "ALL"),
      location: optionalString(formData.get("location")),
    },
  });

  revalidateWedding(weddingId);
}

export async function addVendorAction(weddingId: string, formData: FormData) {
  await requireWeddingAccess(weddingId, {
    resource: "vendors",
    action: "create",
  });

  await db.vendor.create({
    data: {
      weddingId,
      name: requireString(formData.get("name")),
      category: readEnum<VendorCategory>(formData.get("category"), "OTHER"),
      contactName: optionalString(formData.get("contactName")),
      contactEmail: optionalString(formData.get("contactEmail")),
      contactPhone: optionalString(formData.get("contactPhone")),
      website: optionalString(formData.get("website")),
      status: readEnum<VendorStatus>(formData.get("status"), "RESEARCHING"),
      notes: optionalString(formData.get("notes")),
    },
  });

  revalidateWedding(weddingId);
}

export async function addTableAction(weddingId: string, formData: FormData) {
  await requireWeddingAccess(weddingId, {
    resource: "tables",
    action: "create",
  });

  const capacity = optionalNumber(formData.get("capacity")) ?? 8;
  await db.tableAssignment.create({
    data: {
      weddingId,
      label: requireString(formData.get("label")),
      capacity,
      shape: readEnum<TableShape>(formData.get("shape"), "ROUND"),
      seats: {
        create: Array.from({ length: capacity }, (_, position) => ({
          position,
        })),
      },
    },
  });

  revalidateWedding(weddingId);
}

export async function suggestSeatingAction(weddingId: string) {
  await requireWeddingAccess(weddingId, {
    resource: "seating",
    action: "update",
  });

  const [tables, households] = await Promise.all([
    db.tableAssignment.findMany({
      where: { weddingId },
      include: { seats: true },
      orderBy: { createdAt: "asc" },
    }),
    db.household.findMany({
      where: { weddingId, deletedAt: null },
      include: {
        guests: {
          where: { deletedAt: null },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const guests = households.flatMap((household) => household.guests);
  const seats = tables
    .flatMap((table) =>
      Array.from({ length: table.capacity }, (_, position) => {
        const existing = table.seats.find((seat) => seat.position === position);
        return { tableId: table.id, position, id: existing?.id };
      }),
    )
    .slice(0, guests.length);

  await db.$transaction(async (tx) => {
    await tx.seat.updateMany({
      where: { table: { weddingId } },
      data: { guestId: null },
    });

    for (const seat of seats) {
      await tx.seat.upsert({
        where: {
          tableId_position: {
            tableId: seat.tableId,
            position: seat.position,
          },
        },
        update: {},
        create: {
          tableId: seat.tableId,
          position: seat.position,
        },
      });
    }

    for (const [index, guest] of guests.entries()) {
      const seat = seats[index];
      if (!seat) {
        break;
      }

      await tx.seat.update({
        where: {
          tableId_position: {
            tableId: seat.tableId,
            position: seat.position,
          },
        },
        data: { guestId: guest.id },
      });
    }
  });

  revalidateWedding(weddingId);
}

export async function createDocumentAction(
  weddingId: string,
  formData: FormData,
) {
  await requireWeddingAccess(weddingId, {
    resource: "documents",
    action: "create",
  });

  const docType = readEnum<DocType>(formData.get("docType"), "INVITATION");
  const tone = optionalString(formData.get("tone")) ?? "varm och saklig";
  const title = requireString(formData.get("title"));
  const body =
    optionalString(formData.get("body")) ?? defaultDocumentBody(docType);

  await db.document.create({
    data: {
      weddingId,
      docType,
      title,
      style: {
        tone,
        template: "vigsla-editorial",
      },
      versions: {
        create: {
          versionNumber: 1,
          generatedBy: "AI_USER_EDITED",
          promptUsed: tone,
          content: {
            heading: title,
            body,
            closing: "Varmt välkomna.",
          },
        },
      },
    },
  });

  revalidateWedding(weddingId);
}

function revalidateWedding(weddingId: string) {
  revalidatePath(`/app/${weddingId}`);
  revalidatePath(`/app/${weddingId}/oversikt`);
  revalidatePath(`/app/${weddingId}/budget`);
  revalidatePath(`/app/${weddingId}/gaster`);
  revalidatePath(`/app/${weddingId}/bordsplacering`);
  revalidatePath(`/app/${weddingId}/checklista`);
  revalidatePath(`/app/${weddingId}/korschema`);
  revalidatePath(`/app/${weddingId}/dokument`);
  revalidatePath(`/app/${weddingId}/leverantorer`);
}

function requireString(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error("Obligatoriskt fält saknas.");
  }

  return value.trim();
}

function optionalString(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function optionalNumber(value: FormDataEntryValue | null) {
  const text = optionalString(value);
  if (!text) {
    return undefined;
  }

  const parsed = Number.parseInt(text.replace(/\s/g, ""), 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function sekToCents(value: FormDataEntryValue | null) {
  return (optionalNumber(value) ?? 0) * 100;
}

function readEnum<T extends string>(
  value: FormDataEntryValue | null,
  fallback: T,
) {
  return typeof value === "string" && value ? (value as T) : fallback;
}

function readStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

async function readGuestImportSource(formData: FormData) {
  const file = formData.get("guestFile");
  if (isTextUpload(file) && file.size > 0) {
    return file.text();
  }

  return requireString(formData.get("csv"));
}

function isTextUpload(
  value: FormDataEntryValue | null,
): value is FormDataEntryValue & { size: number; text: () => Promise<string> } {
  return (
    typeof value === "object" &&
    value !== null &&
    "size" in value &&
    "text" in value &&
    typeof value.text === "function"
  );
}

function defaultDocumentBody(docType: DocType) {
  if (docType === "CEREMONY_PROGRAM") {
    return "Vigseln inleds med musik, följs av löften, ringväxling och avslutas med gemensam utgång.";
  }

  if (docType === "WELCOME_LETTER") {
    return "Här finns praktisk information inför helgen: tider, plats, klädsel och kontaktpersoner.";
  }

  return "Vi gifter oss och vill gärna fira dagen tillsammans med er. Här hittar ni tid, plats och praktisk information.";
}
