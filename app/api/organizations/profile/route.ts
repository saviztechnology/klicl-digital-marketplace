
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../src/lib/auth";
import { prisma } from "../../../../src/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "ORGANIZATION") {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const profile = await prisma.organizationProfile.findUnique({
      where: { userId: user.id },
      select: {
        id: true,
        organizationName: true,
        organizationType: true,
        region: true,
        district: true,
        address: true,
        contactPerson: true,
        phone: true,
        whatsapp: true,
        requirement: true,
        quantity: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Organization profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      organization: {
        ...profile,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Organization profile GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load organization profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "ORGANIZATION") {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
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

    const quantityValue = body.quantity;
    const quantity =
      quantityValue === "" ||
      quantityValue === null ||
      quantityValue === undefined
        ? null
        : Number(quantityValue);

    if (
      !organizationName ||
      !organizationType ||
      !region ||
      !district ||
      !contactPerson ||
      !phone ||
      !email
    ) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (
      organizationName.length > 200 ||
      organizationType.length > 100 ||
      region.length > 100 ||
      district.length > 100 ||
      address.length > 255 ||
      contactPerson.length > 150 ||
      phone.length > 30 ||
      whatsapp.length > 30 ||
      requirement.length > 150
    ) {
      return NextResponse.json(
        { success: false, message: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const normalizedPhone = phone.replace(/\D/g, "");

    if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    if (whatsapp && whatsapp.replace(/\D/g, "").length < 9) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid WhatsApp number." },
        { status: 400 }
      );
    }

    if (
      quantity !== null &&
      (!Number.isSafeInteger(quantity) || quantity < 1)
    ) {
      return NextResponse.json(
        { success: false, message: "Quantity must be a positive whole number." },
        { status: 400 }
      );
    }

    const existingProfile = await prisma.organizationProfile.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!existingProfile) {
      return NextResponse.json(
        { success: false, message: "Organization profile not found." },
        { status: 404 }
      );
    }

    const [existingEmail, existingPhone, existingUsername] =
      await Promise.all([
        prisma.user.findFirst({
          where: {
            email,
            NOT: { id: user.id },
          },
          select: { id: true },
        }),
        prisma.organizationProfile.findFirst({
          where: {
            phone,
            NOT: { userId: user.id },
          },
          select: { id: true },
        }),
        prisma.user.findFirst({
          where: {
            username: normalizedPhone,
            NOT: { id: user.id },
          },
          select: { id: true },
        }),
      ]);

    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: "This email address is already in use." },
        { status: 409 }
      );
    }

    if (existingPhone || existingUsername) {
      return NextResponse.json(
        { success: false, message: "This phone number is already in use." },
        { status: 409 }
      );
    }

    const updatedOrganization = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          email,
          username: normalizedPhone,
          name: organizationName,
        },
      });

      return tx.organizationProfile.update({
        where: { userId: user.id },
        data: {
          organizationName,
          organizationType,
          region,
          district,
          address: address || null,
          contactPerson,
          phone,
          whatsapp: whatsapp || null,
          requirement: requirement || null,
          quantity,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Organization profile updated successfully.",
      organization: {
        ...updatedOrganization,
        email,
      },
    });
  } catch (error) {
    console.error("Organization profile PATCH error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "Email or phone number is already in use." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update organization profile." },
      { status: 500 }
    );
  }
}
