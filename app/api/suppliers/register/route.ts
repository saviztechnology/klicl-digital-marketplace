
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../src/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const fullName = String(body.fullName ?? "").trim();
    const businessName = String(body.businessName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const whatsapp = String(body.whatsapp ?? "").trim();
    const emailValue = String(body.email ?? "").trim().toLowerCase();
    const region = String(body.region ?? "").trim();
    const district = String(body.district ?? "").trim();
    const password = String(body.password ?? "");
    const confirmPassword = String(body.confirmPassword ?? "");
    const otherSupplyType = String(body.otherSupplyType ?? "").trim();
    const additionalInfo = String(body.additionalInfo ?? "").trim();

    const supplyTypes: string[] = Array.isArray(body.supplyTypes)
      ? body.supplyTypes
          .filter((item: unknown): item is string => typeof item === "string")
          .map((item: string) => item.trim())
          .filter(Boolean)
      : [];

    if (
  !fullName ||
  !phone ||
  !emailValue ||
  !region ||
  !district ||
  !password
) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required fields, including email.",
        },
        { status: 400 }
      );
    }

    if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must contain at least 6 characters.",
        },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "Passwords do not match." },
        { status: 400 }
      );
    }

    if (supplyTypes.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Select at least one supply type.",
        },
        { status: 400 }
      );
    }

    if (
      supplyTypes.includes("Other") &&
      !otherSupplyType
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please specify your other supply type.",
        },
        { status: 400 }
      );
    }

    // Keep phone digits only for the account username.
    const normalizedPhone = phone.replace(/\D/g, "");

    if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    const existingPhone = await prisma.supplierProfile.findUnique({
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

    if (emailValue) {
      const existingEmail = await prisma.user.findUnique({
        where: { email: emailValue },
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
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: fullName,
        email: emailValue,
        username: normalizedPhone,
        password: hashedPassword,
        role: "SUPPLIER",
        supplierProfile: {
          create: {
            fullName,
            businessName: businessName || null,
            phone,
            whatsapp: whatsapp || null,
            region,
            district,
            supplyTypes,
            otherSupplyType: otherSupplyType || null,
            additionalInfo: additionalInfo || null,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        role: true,
        supplierProfile: {
          select: {
            id: true,
            fullName: true,
            businessName: true,
            phone: true,
            whatsapp: true,
            region: true,
            district: true,
            supplyTypes: true,
            otherSupplyType: true,
            additionalInfo: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Supplier registered successfully.",
        supplier: user.supplierProfile,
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
  } catch (error) {
    console.error("POST /api/suppliers/register error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to register supplier. Please try again.",
      },
      { status: 500 }
    );
  }
}
