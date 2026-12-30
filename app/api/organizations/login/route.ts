
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../src/lib/prisma";
import { createSession } from "../../../../src/lib/auth";

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown>;

    try {
      const parsed: unknown = await request.json();

      if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid login data." },
          { status: 400 }
        );
      }

      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const login = String(body.login ?? "").trim();
    const password = body.password;

    if (
      !login ||
      typeof password !== "string" ||
      !password ||
      password.length > 128
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter your login details." },
        { status: 400 }
      );
    }

    const normalizedEmail = login.toLowerCase();
    const normalizedPhone = login.replace(/\D/g, "");

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          ...(normalizedPhone
            ? [{ username: normalizedPhone }]
            : []),
        ],
        role: "ORGANIZATION",
      },
      include: {
        organizationProfile: true,
      },
    });

    if (
      !user ||
      !user.isActive ||
      !user.organizationProfile
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid login details or account is inactive.",
        },
        { status: 401 }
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
          message: "Invalid login details or account is inactive.",
        },
        { status: 401 }
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      success: true,
      message: "Login successful.",
      organization: {
        id: user.organizationProfile.id,
        organizationName:
          user.organizationProfile.organizationName,
      },
    });
  } catch (error) {
    console.error("Organization login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process login. Please try again.",
      },
      { status: 500 }
    );
  }
}
