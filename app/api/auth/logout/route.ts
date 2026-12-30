import { NextResponse } from "next/server";
import { logout } from "../../../../src/lib/auth";

export async function POST() {
  try {
    await logout();

    return NextResponse.json(
      { success: true, message: "Logged out successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/auth/logout error:", error);

    return NextResponse.json(
      { success: false, message: "Logout failed" },
      { status: 500 }
    );
  }
}