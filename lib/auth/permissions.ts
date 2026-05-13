import type { MemberRole, Prisma } from "@prisma/client";

export type WeddingPermissionLevel = "hidden" | "read" | "edit";

export type WeddingResource =
  | "overview"
  | "wedding"
  | "members"
  | "invitations"
  | "billing"
  | "budget"
  | "households"
  | "guests"
  | "tables"
  | "seating"
  | "tasks"
  | "timeline"
  | "documents"
  | "vendors"
  | "uploads"
  | "settings";

export type WeddingAction =
  | "read"
  | "create"
  | "update"
  | "delete"
  | "manage";

export type WeddingPermissionOverrides = Partial<
  Record<WeddingResource, WeddingPermissionLevel>
>;

export const ROLE_PERMISSIONS = {
  OWNER: {
    overview: "edit",
    wedding: "edit",
    members: "edit",
    invitations: "edit",
    billing: "edit",
    budget: "edit",
    households: "edit",
    guests: "edit",
    tables: "edit",
    seating: "edit",
    tasks: "edit",
    timeline: "edit",
    documents: "edit",
    vendors: "edit",
    uploads: "edit",
    settings: "edit",
  },
  COLLABORATOR: {
    overview: "read",
    wedding: "read",
    members: "read",
    invitations: "hidden",
    billing: "hidden",
    budget: "edit",
    households: "edit",
    guests: "edit",
    tables: "edit",
    seating: "edit",
    tasks: "edit",
    timeline: "edit",
    documents: "edit",
    vendors: "edit",
    uploads: "edit",
    settings: "read",
  },
  TOASTMASTER: {
    overview: "read",
    wedding: "read",
    members: "hidden",
    invitations: "hidden",
    billing: "hidden",
    budget: "hidden",
    households: "read",
    guests: "read",
    tables: "read",
    seating: "read",
    tasks: "edit",
    timeline: "edit",
    documents: "read",
    vendors: "read",
    uploads: "read",
    settings: "hidden",
  },
  VIEWER: {
    overview: "read",
    wedding: "read",
    members: "hidden",
    invitations: "hidden",
    billing: "hidden",
    budget: "read",
    households: "read",
    guests: "read",
    tables: "read",
    seating: "read",
    tasks: "read",
    timeline: "read",
    documents: "read",
    vendors: "read",
    uploads: "read",
    settings: "hidden",
  },
} as const satisfies Record<
  MemberRole,
  Record<WeddingResource, WeddingPermissionLevel>
>;

const WRITE_ACTIONS = new Set<WeddingAction>([
  "create",
  "update",
  "delete",
  "manage",
]);

export function getWeddingPermissionLevel(
  role: MemberRole,
  resource: WeddingResource,
  overrides?: Prisma.JsonValue,
): WeddingPermissionLevel {
  const parsedOverrides = parsePermissionOverrides(overrides);

  return parsedOverrides[resource] ?? ROLE_PERMISSIONS[role][resource];
}

export function canAccessWeddingResource(
  role: MemberRole,
  resource: WeddingResource,
  action: WeddingAction = "read",
  overrides?: Prisma.JsonValue,
): boolean {
  const level = getWeddingPermissionLevel(role, resource, overrides);

  if (level === "hidden") {
    return false;
  }

  if (WRITE_ACTIONS.has(action)) {
    return level === "edit";
  }

  return level === "read" || level === "edit";
}

function parsePermissionOverrides(
  value: Prisma.JsonValue | undefined,
): WeddingPermissionOverrides {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const overrides: WeddingPermissionOverrides = {};

  for (const [resource, level] of Object.entries(value)) {
    if (!isWeddingResource(resource) || !isWeddingPermissionLevel(level)) {
      continue;
    }

    overrides[resource] = level;
  }

  return overrides;
}

function isWeddingResource(value: string): value is WeddingResource {
  return value in ROLE_PERMISSIONS.OWNER;
}

function isWeddingPermissionLevel(
  value: unknown,
): value is WeddingPermissionLevel {
  return value === "hidden" || value === "read" || value === "edit";
}
