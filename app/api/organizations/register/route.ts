
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../src/lib/prisma";

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown>;

    try {
      const parsedBody: unknown = await request.json();

      if (
        !parsedBody ||
        typeof parsedBody !== "object" ||
        Array.isArray(parsedBody)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid registration data." },
          { status: 400 }
        );
      }

      body = parsedBody as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const organizationName = String(body.organizationName ?? "").trim();
    const organizationType = String(body.organizationType ?? "").trim();
    const region = String(body.region ?? "").trim();
    const district = String(body.district ?? "").trim();
    const address = String(body.address ?? "").trim();
    const contactPerson = String(body.contactPerson ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const whatsapp = String(body.whatsapp ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const requirement = String(body.requirement ?? "").trim();
    const password = String(body.password ?? "");
    const confirmPassword = String(body.confirmPassword ?? "");

    const quantityValue = body.quantity;

    const quantity =
      quantityValue === "" ||
      quantityValue === null ||
      quantityValue === undefined
        ? null
        : Number(quantityValue);

    // Required fields
    if (
      !organizationName ||
      !organizationType ||
      !region ||
      !district ||
      !address ||
      !contactPerson ||
      !phone ||
      !email ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    // Basic length validation
    if (
      organizationName.length > 150 ||
      organizationType.length > 100 ||
      region.length > 100 ||
      district.length > 100 ||
      address.length > 250 ||
      contactPerson.length > 150 ||
      phone.length > 30 ||
      whatsapp.length > 30 ||
      email.length > 254
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more fields exceed the allowed length.",
        },
        { status: 400 }
      );
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    // Password validation
    if (password.length < 12) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must contain at least 12 characters.",
        },
        { status: 400 }
      );
    }

    if (password.length > 128) {
      return NextResponse.json(
        {
          success: false,
          message: "Password is too long.",
        },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Passwords do not match.",
        },
        { status: 400 }
      );
    }

    // Quantity validation
    if (
      quantity !== null &&
      (!Number.isSafeInteger(quantity) || quantity < 1)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid quantity.",
        },
        { status: 400 }
      );
    }

    // Normalize phone number for account username
    const normalizedPhone = phone.replace(/\D/g, "");

    if (
      normalizedPhone.length < 9 ||
      normalizedPhone.length > 15
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid phone number.",
        },
        { status: 400 }
      );
    }

    // Check existing organization phone
    const existingPhone =
      await prisma.organizationProfile.findUnique({
        where: { phone },
        select: { id: true },
      });

    if (existingPhone) {
      return NextResponse.json(
        {
          success: false,
          message: "This phone number is already registered.",
        },
        { status: 409 }
      );
    }

    // Check existing username
    const existingUsername = await prisma.user.findUnique({
      where: { username: normalizedPhone },
      select: { id: true },
    });

    if (existingUsername) {
      return NextResponse.json(
        {
          success: false,
          message: "This phone number is already linked to an account.",
        },
        { status: 409 }
      );
    }

    // Check existing email
    const existingEmail = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "This email address is already registered.",
        },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user and organization profile together
    const user = await prisma.user.create({
      data: {
        name: organizationName,
        email,
        username: normalizedPhone,
        password: hashedPassword,
        role: "ORGANIZATION",

        organizationProfile: {
          create: {
            organizationName,
            organizationType,
            region,
            district,
            address,
            contactPerson,
            phone,
            whatsapp: whatsapp || null,
            requirement: requirement || null,
            quantity,
          },
        },
      },

      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        role: true,
        organizationProfile: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Organization registered successfully.",
        organization: user.organizationProfile,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          username: user.username,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error(
      "POST /api/organizations/register error:",
      error
    );

    // Handle database unique constraint conflicts
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This email address or phone number is already registered.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to register organization. Please try again.",
      },
      { status: 500 }
    );
  }
}
