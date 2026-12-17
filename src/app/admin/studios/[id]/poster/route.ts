import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import QRCode from "qrcode";
import sharp from "sharp";
import { currentUser, isAdminEmail } from "@/lib/auth";
import { getStudio, listBrands, listChallenges, studioKeys } from "@/lib/data";
import { baseUrl } from "@/lib/url";

// Colours of the app design (Dec 2026): cobalt blue, soft blue tint, navy ink, pink only as highlight.
const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const BLUE = hex("#4763ee");
const TINT = hex("#eef1fd");
const INK = hex("#161b38");
const PINK = hex("#fb5c95");
const WHITE = rgb(1, 1, 1);
const GREY = hex("#5b6078");

function centered(page: PDFPage, text: string, font: PDFFont, size: number, y: number, color = INK) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (page.getWidth() - w) / 2, y, size, font, color });
}

function fit(text: string, font: PDFFont, max: number, width: number) {
  let size = max;
  while (size > 12 && font.widthOfTextAtSize(text, size) > width) size -= 1;
  return size;
}

// Rounded rectangle; x/y = bottom-left like the rest of pdf-lib.
function roundRect(page: PDFPage, x: number, y: number, w: number, h: number, r: number, color: RGB, border?: RGB) {
  const p = `M ${r} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;
  page.drawSvgPath(p, { x, y: y + h, color, borderColor: border, borderWidth: border ? 1 : 0 });
}

// Brand logos are stored as data URLs (png/jpg/webp/svg); pdf-lib only embeds png/jpg, so convert to a square png.
async function logoImage(doc: PDFDocument, dataUrl: string | null | undefined): Promise<PDFImage | null> {
  const m = dataUrl?.match(/^data:[^;]+;base64,(.+)$/);
  if (!m) return null;
  try {
    const png = await sharp(Buffer.from(m[1], "base64")).resize(240, 240, { fit: "cover" })
      .composite([{ input: Buffer.from('<svg width="240" height="240"><rect width="240" height="240" rx="48" fill="#fff"/></svg>'), blend: "dest-in" }])
      .png()
      .toBuffer();
    return await doc.embedPng(png);
  } catch {
    return null;
  }
}

export async function GET(req: Request, ctx: RouteContext<"/admin/studios/[id]/poster">) {
  const u = await currentUser();
  if (!u || !isAdminEmail(u.email)) return new NextResponse("Forbidden", { status: 403 });
  const { id } = await ctx.params;
  const variant = new URL(req.url).searchParams.get("v") || "a";
  const studio = await getStudio(id);
  if (!studio) return new NextResponse("Not found", { status: 404 });

  const key = (await studioKeys()).get(studio.id) || "";
  const url = `${await baseUrl()}/c/${studio.slug}?k=${key}`;

  // Brands that are live right now: active brand with at least one active challenge.
  const liveBrandIds = new Set((await listChallenges(true)).map((c) => c.brand_id));
  const brands = (await listBrands()).filter((b) => b.active && liveBrandIds.has(b.id)).slice(0, 8);

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const dir = path.join(process.cwd(), "assets", "fonts");
  const xbold = await doc.embedFont(await readFile(path.join(dir, "PlusJakartaSans-ExtraBold.ttf")), { subset: true });
  const bold = await doc.embedFont(await readFile(path.join(dir, "PlusJakartaSans-Bold.ttf")), { subset: true });
  const reg = await doc.embedFont(await readFile(path.join(dir, "PlusJakartaSans-Medium.ttf")), { subset: true });

  const page = doc.addPage([595.28, 841.89]); // A4
  const W = page.getWidth();
  const H = page.getHeight();
  const M = 36;
  // Design variant (Patrick, Dec 17: the QR code must be the highlight). a = white page, b = blue page.
  const blue = variant === "b";
  const fg = blue ? WHITE : INK;
  const sub = blue ? hex("#dfe6ff") : GREY;
  if (blue) page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: BLUE });

  // Header: the Circuit name is the big title (Patrick: "Mach The Munich Circuit more prominent").
  const title = "The Munich Circuit";
  centered(page, title, xbold, fit(title, xbold, 46, W - 2 * M), H - 74, blue ? WHITE : BLUE);
  centered(page, "Scan & hol dir deinen Stempel", bold, 18, H - 104, fg);
  centered(page, "Scan & collect your stamp", reg, 12, H - 122, sub);

  // The QR code is the hero: as big as the page allows, in a bold frame with a pink "scan me" pill.
  const qrPng = await QRCode.toBuffer(url, { width: 1200, margin: 1, errorCorrectionLevel: "M", color: { dark: "#161b38", light: "#ffffff" } });
  const qr = await doc.embedPng(qrPng);
  const size = 326;
  const frame = size + 56;
  const fy = H - 146 - frame;
  const fx = (W - frame) / 2;
  roundRect(page, fx, fy, frame, frame, 40, blue ? WHITE : BLUE);
  roundRect(page, fx + 14, fy + 14, frame - 28, frame - 28, 28, WHITE);
  page.drawImage(qr, { x: (W - size) / 2, y: fy + 28, width: size, height: size });
  const pillText = "SCAN ME";
  const pw = xbold.widthOfTextAtSize(pillText, 15) + 44;
  roundRect(page, (W - pw) / 2, fy - 18, pw, 36, 18, PINK);
  centered(page, pillText, xbold, 15, fy - 5, WHITE);

  // Studio name
  const nameSize = fit(studio.name, xbold, 22, W - 2 * M);
  centered(page, studio.name, xbold, nameSize, fy - 56, fg);

  // Steps in one compact line.
  centered(page, "1 QR scannen  ·  2 Challenge wählen  ·  3 Stempel sammeln", bold, 11, fy - 84, fg);
  centered(page, "Scan · pick your challenge · collect your stamp  —  1 Stempel pro Spot und Tag", reg, 9, fy - 99, sub);

  // Brands that are live right now.
  if (brands.length) {
    const logo = 40;
    const cell = Math.min(72, (W - 2 * M) / brands.length);
    const rowW = cell * brands.length;
    const by = M + 44;
    if (blue) roundRect(page, M, by - 16, W - 2 * M, logo + 58, 20, WHITE);
    centered(page, "MIT DABEI · BRANDS ON BOARD", bold, 8.5, by + logo + 24, GREY);
    for (const [i, b] of brands.entries()) {
      const cx = (W - rowW) / 2 + cell * i + cell / 2;
      const img = await logoImage(doc, b.logo);
      roundRect(page, cx - logo / 2, by + 12, logo, logo, 9, TINT);
      if (img) page.drawImage(img, { x: cx - logo / 2, y: by + 12, width: logo, height: logo });
      else {
        const ab = b.name.slice(0, 2).toUpperCase();
        page.drawText(ab, { x: cx - xbold.widthOfTextAtSize(ab, 14) / 2, y: by + 12 + logo / 2 - 5, size: 14, font: xbold, color: BLUE });
      }
      let ns = 8.5;
      while (ns > 6 && reg.widthOfTextAtSize(b.name, ns) > cell - 6) ns -= 0.5;
      page.drawText(b.name, { x: cx - reg.widthOfTextAtSize(b.name, ns) / 2, y: by, size: ns, font: reg, color: INK });
    }
  }

  // Bottom line: the promise + link.
  centered(page, "6 Stempel = dein Gutschein  ·  6 stamps = a voucher from a brand you love", bold, 10, M + 4, fg);
  centered(page, url.replace(/^https?:\/\//, ""), reg, 7, M - 9, sub);

  const bytes = await doc.save();
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="circuit-poster-${studio.slug}.pdf"`,
    },
  });
}
