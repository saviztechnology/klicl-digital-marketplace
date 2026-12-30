
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../src/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Not authenticated.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        permissions: user.permissions,
        supplierProfile: user.supplierProfile,
        shopAssignments: user.shopAssignments.map((assignment) => ({
          id: assignment.id,
          shopId: assignment.shopId,
          shop: assignment.shop
            ? {
                id: assignment.shop.id,
                code: assignment.shop.code,
                name: assignment.shop.name,
                phone: assignment.shop.phone,
                email: assignment.shop.email,
                address: assignment.shop.address,
                city: assignment.shop.city,
                region: assignment.shop.region,
                isActive: assignment.shop.isActive,
              }
            : null,
        })),
      },
    });
  } catch (error) {
    console.error("AUTH ME ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load current user.",
      },
      { status: 500 }
    );
  }
}
