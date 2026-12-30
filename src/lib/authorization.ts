
import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import {
  Permission,
  Role,
} from "../generated/prisma/client";

type CurrentUser = NonNullable<
  Awaited<ReturnType<typeof getCurrentUser>>
>;

type AuthResult =
  | {
      authorized: true;
      user: CurrentUser;
    }
  | {
      authorized: false;
      response: NextResponse;
    };

/*
 * Require a logged-in user.
 */
export async function requireAuth(): Promise<AuthResult> {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return {
        authorized: false,
        response: NextResponse.json(
          {
            success: false,
            message: "Unauthorized. Please log in.",
          },
          { status: 401 }
        ),
      };
    }

    return {
      authorized: true,
      user,
    };
  } catch (error) {
    console.error("AUTHORIZATION ERROR:", error);

    return {
      authorized: false,
      response: NextResponse.json(
        {
          success: false,
          message: "Unable to verify authentication.",
        },
        { status: 500 }
      ),
    };
  }
}

/*
 * Require one of the specified roles.
 */
export async function requireRole(
  allowedRoles: Role[]
): Promise<AuthResult> {
  const auth = await requireAuth();

  if (!auth.authorized) {
    return auth;
  }

  if (!allowedRoles.includes(auth.user.role)) {
    return {
      authorized: false,
      response: NextResponse.json(
        {
          success: false,
          message:
            "Forbidden. You do not have permission to access this resource.",
        },
        { status: 403 }
      ),
    };
  }

  return auth;
}

/*
 * Require ADMIN.
 */
export async function requireAdmin(): Promise<AuthResult> {
  return requireRole([Role.ADMIN]);
}

/*
 * Require a specific permission.
 */
export async function requirePermission(
  permission: Permission
): Promise<AuthResult> {
  const auth = await requireAuth();

  if (!auth.authorized) {
    return auth;
  }

  // ADMIN has access to everything.
  if (auth.user.role === Role.ADMIN) {
    return auth;
  }

  // Check assigned permissions.
  if (!auth.user.permissions.includes(permission)) {
    return {
      authorized: false,
      response: NextResponse.json(
        {
          success: false,
          message:
            "Forbidden. You do not have the required permission.",
        },
        { status: 403 }
      ),
    };
  }

  return auth;
}
