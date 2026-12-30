import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../src/lib/prisma";
import { createSession } from "../../../../src/lib/auth";

function normalizePhone(value: string) {
  return value.replace(/[\s-]/g, "");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = String(body.identifier ?? "").trim();
    const password = String(body.password ?? "");

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, message: "Enter your phone/email and password." },
        { status: 400 }
      );
    }

    const normalizedIdentifier = identifier.toLowerCase();
    const normalizedPhone = normalizePhone(identifier);

    const user = await prisma.user.findFirst({
      where: {
        role: "SUPPLIER",
        OR: [
          { email: normalizedIdentifier },
          { username: normalizedPhone },
          {
            supplierProfile: {
              is: { phone: normalizedPhone },
            },
          },
        ],
      },
      include: {
        supplierProfile: true,
        shopAssignments: { include: { shop: true } },
      },
    });

    if (!user || !user.supplierProfile) {
      return NextResponse.json(
        { success: false, message: "Supplier account or credentials not found." },
        { status: 401 }
      );
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return NextResponse.json(
        { success: false, message: "Supplier account or credentials not found." },
        { status: 401 }
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        supplier: user.supplierProfile,
      },
    });
  } catch (error) {
    console.error("POST /api/suppliers/login error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to process supplier login." },
      { status: 500 }
    );
  }
}