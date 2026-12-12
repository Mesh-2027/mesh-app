import { type NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { currentUser, isAdminEmail } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const u = await currentUser();
  if (!u || !isAdminEmail(u.email)) return new NextResponse("Forbidden", { status: 403 });
  const text = req.nextUrl.searchParams.get("text") || "";
  const name = (req.nextUrl.searchParams.get("name") || "qr").replace(/[^a-z0-9-]/gi, "");
  const png = await QRCode.toBuffer(text, { width: 1200, margin: 2, color: { dark: "#1d1d20", light: "#ffffff" } });
  return new NextResponse(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Content-Disposition": `attachment; filename="${name}.png"` },
  });
}
