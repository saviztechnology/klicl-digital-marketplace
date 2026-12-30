
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import crypto from "crypto";
import { requireAdmin } from "../../../../src/lib/authorization";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return auth.response;
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select an image file." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES[file.type as keyof typeof ALLOWED_TYPES]) {
      return NextResponse.json(
        { success: false, message: "Only JPG, PNG and WEBP images are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Image must be greater than 0 and not exceed 5 MB." },
        { status: 400 }
      );
    }

    const extension = ALLOWED_TYPES[file.type as keyof typeof ALLOWED_TYPES];
    const filename = `products/${crypto.randomUUID()}.${extension}`;

    const blob = await put(filename, file, {
      access: "public",
      contentType: file.type,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product image uploaded successfully.",
        imageUrl: blob.url,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/uploads/products error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to upload product image." },
      { status: 500 }
    );
  }
}
