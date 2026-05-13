import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { MemberRole, Prisma } from "@prisma/client";

import {
  ForbiddenError,
  NotAMemberError,
  NotAuthenticatedError,
} from "./errors";
import {
  canAccessWeddingResource,
  type WeddingAction,
  type WeddingResource,
} from "./permissions";

const weddingAccessInclude = {
  wedding: true,
  user: true,
} satisfies Prisma.WeddingMemberInclude;

export type WeddingAccess = Prisma.WeddingMemberGetPayload<{
  include: typeof weddingAccessInclude;
}>;

export interface RequireWeddingAccessOptions {
  resource?: WeddingResource;
  action?: WeddingAction;
}

export interface WeddingAccessContext {
  member: WeddingAccess;
  wedding: WeddingAccess["wedding"];
  user: WeddingAccess["user"];
  userId: string;
  role: MemberRole;
  can: (resource: WeddingResource, action?: WeddingAction) => boolean;
}

export async function requireWeddingAccess(
  weddingId: string,
  options: RequireWeddingAccessOptions = {},
): Promise<WeddingAccessContext> {
  const session = await auth();
  const userId =
    session?.user &&
    "id" in session.user &&
    typeof session.user.id === "string"
      ? session.user.id
      : undefined;

  if (!userId) {
    throw new NotAuthenticatedError();
  }

  const member = await db.weddingMember.findFirst({
    where: {
      userId,
      weddingId,
      acceptedAt: {
        not: null,
      },
      wedding: {
        deletedAt: null,
      },
    },
    include: weddingAccessInclude,
  });

  if (!member) {
    throw new NotAMemberError();
  }

  const can = (resource: WeddingResource, action: WeddingAction = "read") =>
    canAccessWeddingResource(member.role, resource, action, member.permissions);

  if (options.resource && !can(options.resource, options.action ?? "read")) {
    throw new ForbiddenError();
  }

  return {
    member,
    wedding: member.wedding,
    user: member.user,
    userId,
    role: member.role,
    can,
  };
}

export {
  canAccessWeddingResource,
  getWeddingPermissionLevel,
  ROLE_PERMISSIONS,
} from "./permissions";
export type {
  WeddingAction,
  WeddingPermissionLevel,
  WeddingPermissionOverrides,
  WeddingResource,
} from "./permissions";
export {
  ForbiddenError,
  NotAMemberError,
  NotAuthenticatedError,
} from "./errors";
