import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../src/lib/auth";

export const dynamic = "force-dynamic";

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Please log in to continue.", 401);
    }

    if (user.role !== "SUPPLIER" || !user.supplierProfile) {
      return errorResponse("Supplier profile not found.", 403);
    }

    return NextResponse.json({
      success: true,
      supplier: {
        id: user.supplierProfile.id,
        userId: user.id,
        fullName: user.supplierProfile.fullName,
        businessName: user.supplierProfile.businessName ?? "",
        phone: user.supplierProfile.phone,
        whatsapp: user.supplierProfile.whatsapp ?? "",
        email: user.email ?? "",
        region: user.supplierProfile.region,
        district: user.supplierProfile.district,
        supplyTypes: user.supplierProfile.supplyTypes,
        otherSupplyType: user.supplierProfile.otherSupplyType ?? "",
        additionalInfo: user.supplierProfile.additionalInfo ?? "",
        createdAt: user.supplierProfile.createdAt,
        updatedAt: user.supplierProfile.updatedAt,
      },
    });
  } catch (error) {
    console.error("GET /api/suppliers/profile error:", error);
    return errorResponse("Unable to load supplier profile.", 500);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Please log in to continue.", 401);
    }

    if (user.role !== "SUPPLIER" || !user.supplierProfile) {
      return errorResponse("Supplier profile not found.", 403);
    }

    const body = await request.json();

    const fullName = String(body.fullName ?? "").trim();
    const businessName = String(body.businessName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const whatsapp = String(body.whatsapp ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const region = String(body.region ?? "").trim();
    const district = String(body.district ?? "").trim();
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
      !region ||
      !district ||
      !email
    ) {
      return errorResponse(
        "Please complete all required fields.",
        400
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return errorResponse("Please enter a valid email address.", 400);
    }

    const normalizedPhone = phone.replace(/\D/g, "");

    if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
      return errorResponse("Please enter a valid phone number.", 400);
    }

    if (supplyTypes.length === 0) {
      return errorResponse("Select at least one supply type.", 400);
    }

    if (supplyTypes.includes("Other") && !otherSupplyType) {
      return errorResponse(
        "Please specify your other supply type.",
        400
      );
    }

    const [existingPhone, existingEmail, existingUsername] =
      await Promise.all([
        prisma.supplierProfile.findFirst({
          where: {
            phone,
            NOT: { userId: user.id },
          },
          select: { id: true },
        }),
        prisma.user.findFirst({
          where: {
            email,
            NOT: { id: user.id },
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

    if (existingPhone) {
      return errorResponse(
        "This phone number is already registered to another supplier.",
        409
      );
    }

    if (existingEmail) {
      return errorResponse(
        "This email address is already registered.",
        409
      );
    }

    if (existingUsername) {
      return errorResponse(
        "This phone number is already linked to another account.",
        409
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          name: fullName,
          email,
          username: normalizedPhone,
        },
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
        },
      });

      const updatedProfile = await tx.supplierProfile.update({
        where: { userId: user.id },
        data: {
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
      });

      return { user: updatedUser, profile: updatedProfile };
    });

    return NextResponse.json({
      success: true,
      message: "Supplier profile updated successfully.",
      supplier: {
        id: updated.profile.id,
        userId: updated.user.id,
        fullName: updated.profile.fullName,
        businessName: updated.profile.businessName ?? "",
        phone: updated.profile.phone,
        whatsapp: updated.profile.whatsapp ?? "",
        email: updated.user.email ?? "",
        region: updated.profile.region,
        district: updated.profile.district,
        supplyTypes: updated.profile.supplyTypes,
        otherSupplyType: updated.profile.otherSupplyType ?? "",
        additionalInfo: updated.profile.additionalInfo ?? "",
        createdAt: updated.profile.createdAt,
        updatedAt: updated.profile.updatedAt,
      },
    });
  } catch (error) {
    console.error("PUT /api/suppliers/profile error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return errorResponse(
        "The email or phone number is already in use.",
        409
      );
    }

    return errorResponse(
      "Unable to update supplier profile. Please try again.",
      500
    );
  }
}