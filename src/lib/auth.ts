
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SESSION_COOKIE = "klicl-session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

/**
 * Create a database session and save its ID
 * in a secure HTTP-only cookie.
 */
export async function createSession(userId: number) {
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  const session = await prisma.session.create({
    data: {
      userId,
      expiresAt,
    },
  });

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, session.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return session;
}

/**
 * Delete the current database session
 * and clear the session cookie.
 */
export async function logout() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;

  if (sessionId) {
    await prisma.session.deleteMany({
      where: { id: sessionId },
    });
  }

  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}

/**
 * Get the currently authenticated user,
 * including supplier profile and assigned shops.
 */
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;

  if (!sessionId) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      user: {
        include: {
  supplierProfile: true,
  organizationProfile: true,
  shopAssignments: {
    include: {
      shop: true,
    },
  },
},
      },
    },
  });

  if (!session) {
    return null;
  }

  if (
    session.expiresAt <= new Date() ||
    !session.user.isActive
  ) {
    await prisma.session.deleteMany({
      where: { id: sessionId },
    });

    cookieStore.set(SESSION_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });

    return null;
  }

  return session.user;
}

/**
 * Allow only ADMIN and HEAD_OF_SALES
 * to access management features.
 */
export async function hasManagementAccess() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  if (
    user.role !== "ADMIN" &&
    user.role !== "HEAD_OF_SALES"
  ) {
    return null;
  }

  return user;
}
