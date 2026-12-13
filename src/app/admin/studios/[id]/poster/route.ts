import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import QRCode from "qrcode";
import { currentUser, isAdminEmail } from "@/lib/auth";
import { getStudio, studioKeys } from "@/lib/data";
import { baseUrl } from "@/lib/url";

const BURGUNDY = rgb(0xa3 / 255, 0x24 / 255, 0x3b / 255);
const SKY = rgb(0xbc / 255, 0xd8 / 255, 0xf1 / 255);
const INK = rgb(0x1d / 255, 0x1d / 255, 0x20 / 255);
const WHITE = rgb(1, 1, 1);
const GREY = rgb(0.35, 0.35, 0.38);

function centered(page: PDFPage, text: string, font: PDFFont, size: number, y: number, color = INK) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (page.getWidth() - w) / 2, y, size, font, color });
}

function fit(text: string, font: PDFFont, max: number, width: number) {
  let size = max;
  while (size > 14 && font.widthOfTextAtSize(text, size) > width) size -= 1;
  return size;
}

export async function GET(_req: Request, ctx: RouteContext<"/admin/studios/[id]/poster">) {
  const u = await currentUser();
  if (!u || !isAdminEmail(u.email)) return new NextResponse("Forbidden", { status: 403 });
  const { id } = await ctx.params;
  const studio = await getStudio(id);
  if (!studio) return new NextResponse("Not found", { status: 404 });

  const key = (await studioKeys()).get(studio.id) || "";
  const url = `${await baseUrl()}/c/${studio.slug}?k=${key}`;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const dir = path.join(process.cwd(), "assets", "fonts");
  const slab = await doc.embedFont(await readFile(path.join(dir, "RobotoSlab-ExtraBold.ttf")), { subset: true });
  const bold = await doc.embedFont(await readFile(path.join(dir, "Roboto-Bold.ttf")), { subset: true });
  const reg = await doc.embedFont(await readFile(path.join(dir, "Roboto-Regular.ttf")), { subset: true });

  const page = doc.addPage([595.28, 841.89]); // A4
  const W = page.getWidth();
  const H = page.getHeight();

  // Header band
  page.drawRectangle({ x: 0, y: H - 230, width: W, height: 230, color: SKY });
  centered(page, "THE MUNICH CIRCUIT", bold, 14, H - 52, BURGUNDY);
  centered(page, "Hol dir deinen Stempel!", slab, 40, H - 105);
  centered(page, "Collect your stamp!", slab, 24, H - 140, BURGUNDY);
  const nameSize = fit(studio.name, bold, 26, W - 80);
  centered(page, studio.name, bold, nameSize, H - 192);

  // QR code
  const qrPng = await QRCode.toBuffer(url, { width: 1000, margin: 1, errorCorrectionLevel: "M", color: { dark: "#1d1d20", light: "#ffffff" } });
  const qr = await doc.embedPng(qrPng);
  const size = 280;
  const qx = (W - size) / 2;
  const qy = H - 230 - 36 - size;
  page.drawRectangle({ x: qx - 16, y: qy - 16, width: size + 32, height: size + 32, color: WHITE, borderColor: BURGUNDY, borderWidth: 4 });
  page.drawImage(qr, { x: qx, y: qy, width: size, height: size });

  // Steps
  const steps: [string, string][] = [
    ["QR-Code scannen", "Scan the QR code"],
    ["Challenge wählen", "Pick your challenge"],
    ["Stempel sammeln", "Collect your stamp"],
  ];
  const colW = (W - 80) / 3;
  const sy = qy - 76;
  steps.forEach(([de, en], i) => {
    const cx = 40 + colW * i + colW / 2;
    page.drawCircle({ x: cx, y: sy + 8, size: 16, color: BURGUNDY });
    const n = String(i + 1);
    page.drawText(n, { x: cx - slab.widthOfTextAtSize(n, 16) / 2, y: sy + 2, size: 16, font: slab, color: WHITE });
    page.drawText(de, { x: cx - bold.widthOfTextAtSize(de, 13) / 2, y: sy - 28, size: 13, font: bold, color: INK });
    page.drawText(en, { x: cx - reg.widthOfTextAtSize(en, 11) / 2, y: sy - 44, size: 11, font: reg, color: GREY });
  });

  centered(page, "1 Stempel pro Spot und Tag · 1 stamp per spot per day", reg, 11, sy - 72, GREY);

  // Footer band
  page.drawRectangle({ x: 0, y: 0, width: W, height: 104, color: BURGUNDY });
  centered(page, "6 Stempel = dein Gutschein", slab, 24, 62, WHITE);
  centered(page, "6 stamps = a voucher from a brand you love", reg, 13, 40, WHITE);
  centered(page, url.replace(/^https?:\/\//, ""), reg, 9, 18, SKY);

  const bytes = await doc.save();
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="circuit-poster-${studio.slug}.pdf"`,
    },
  });
}
