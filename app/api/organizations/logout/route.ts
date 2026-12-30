
import { NextResponse } from "next/server";
import { logout } from "../../../../src/lib/auth";

export async function POST() {
  try {
    await logout();

    return NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Organization logout error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to log out. Please try again.",
      },
      { status: 500 }
    );
  }
}
