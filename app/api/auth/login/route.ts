
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../src/lib/prisma";
import { createSession } from "../../../../src/lib/auth";

const ALLOWED_ROLES = [
  "ADMIN",
  "HEAD_OF_SALES",
  "PROCUREMENT",
  "SHOP_MANAGER",
  "SHOP_STAFF",
] as const;

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const identifier = String(body.identifier || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email/username and password are required.",
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { username: identifier },
        ],
      },
      include: {
        shopAssignments: {
          include: {
            shop: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email/username or password.",
        },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Your account is inactive. Contact the administrator.",
        },
        { status: 403 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email/username or password.",
        },
        { status: 401 }
      );
    }

    // This endpoint is reserved for KLICL staff and management.
    // Organization and Supplier accounts must use their own login flows.
    if (
      !ALLOWED_ROLES.includes(
        user.role as (typeof ALLOWED_ROLES)[number]
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This account must use its designated login page.",
        },
        { status: 403 }
      );
    }

    // Create a session only after credentials and role are validated.
    await createSession(user.id);

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      permissions: user.permissions,
      shops: user.shopAssignments.map((assignment) => ({
        id: assignment.shop.id,
        code: assignment.shop.code,
        name: assignment.shop.name,
        city: assignment.shop.city,
        region: assignment.shop.region,
      })),
    };

    return NextResponse.json({
      success: true,
      message: "Login successful.",
      user: safeUser,
    });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process login.",
      },
      { status: 500 }
    );
  }
}
