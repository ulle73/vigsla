"use server";

import { redirect } from "next/navigation";
import type { RsvpStatus } from "@prisma/client";

import { db } from "@/lib/db";

export async function submitRsvpAction(formData: FormData) {
  const token = requireString(formData.get("token"));
  const status = readRsvpStatus(formData.get("status"));
  const household = await db.household.findUniqueOrThrow({
    where: { rsvpToken: token },
    include: { guests: true },
  });

  await db.$transaction([
    db.household.update({
      where: { id: household.id },
      data: { rsvpStatus: status },
    }),
    ...household.guests.map((guest) =>
      db.guest.update({
        where: { id: guest.id },
        data: { rsvpStatus: status },
      }),
    ),
  ]);

  redirect(`/v/tack?status=${status.toLowerCase()}`);
}

function requireString(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error("Obligatoriskt fält saknas.");
  }

  return value.trim();
}

function readRsvpStatus(value: FormDataEntryValue | null): RsvpStatus {
  return value === "DECLINED" ? "DECLINED" : "ACCEPTED";
}
