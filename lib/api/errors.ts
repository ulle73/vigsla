import { NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  ForbiddenError,
  NotAMemberError,
  NotAuthenticatedError,
} from "@/lib/auth/errors";

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export type ApiRouteHandler<TContext = unknown> = (
  request: Request,
  context: TContext,
) => Promise<Response> | Response;

export function withApiErrorHandler<TContext = unknown>(
  handler: ApiRouteHandler<TContext>,
): ApiRouteHandler<TContext> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return apiErrorResponse(error);
    }
  };
}

export function apiErrorResponse(
  error: unknown,
): NextResponse<ApiErrorResponse> {
  if (error instanceof NotAuthenticatedError) {
    return jsonError("NOT_AUTHENTICATED", error.message, 401);
  }

  if (error instanceof NotAMemberError) {
    return jsonError("NOT_A_MEMBER", error.message, 404);
  }

  if (error instanceof ForbiddenError) {
    return jsonError("FORBIDDEN", error.message, 403);
  }

  if (error instanceof ZodError) {
    return jsonError(
      "VALIDATION_ERROR",
      "Kontrollera fälten och försök igen.",
      400,
    );
  }

  return jsonError(
    "INTERNAL_SERVER_ERROR",
    "Något gick fel. Försök igen eller kontakta support om felet kvarstår.",
    500,
  );
}

function jsonError(
  code: string,
  message: string,
  status: number,
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      error: {
        code,
        message,
      },
    },
    { status },
  );
}
