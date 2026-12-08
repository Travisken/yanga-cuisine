import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { can } from "@/lib/permissions";

const FOLDERS = {
  products: "yanga-cuisine/products",
  categories: "yanga-cuisine/categories",
  homepage: "yanga-cuisine/homepage",
  gallery: "yanga-cuisine/gallery",
  testimonials: "yanga-cuisine/testimonials",
  announcements: "yanga-cuisine/announcements",
} as const;
const FORMATS = { image: "jpg,jpeg,png,webp,avif", video: "mp4,webm,mov" } as const;

/**
 * Signs a Cloudinary upload so the browser can upload directly without ever seeing the API secret.
 * Only signed-in users with content permission can request a signature, and only for known folders and kinds.
 */
export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || !can(admin.role, "content.manage")) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as { folder?: string; kind?: string };
  const folderKey = body.folder && body.folder in FOLDERS ? (body.folder as keyof typeof FOLDERS) : "products";
  const kind = body.kind === "video" ? "video" : "image";
  const folder = FOLDERS[folderKey];
  const allowedFormats = FORMATS[kind];

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  // Parameters must be signed in alphabetical order.
  const toSign = `allowed_formats=${allowedFormats}&folder=${folder}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(toSign + apiSecret).digest("hex");

  return NextResponse.json({ cloudName, apiKey, timestamp, signature, folder, allowedFormats });
}
