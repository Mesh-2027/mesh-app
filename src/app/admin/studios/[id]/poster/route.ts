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

export async function GET(_req: Request, ctx: RouteContext<"/admin/studios/[id]/poster">) {
  const u = await currentUser();
  if (!u || !isAdminEmail(u.email)) return new NextResponse("Forbidden", { status: 403 });
  const { id } = await ctx.params;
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

  // Hero card: blue, rounded, white headline, studio name as a white label.
  const heroH = 180;
  const heroY = H - M - heroH;
  roundRect(page, M, heroY, W - 2 * M, heroH, 26, BLUE);
  const kicker = "THE MUNICH CIRCUIT";
  const kw = bold.widthOfTextAtSize(kicker, 10) + 22;
  roundRect(page, (W - kw) / 2, heroY + heroH - 42, kw, 22, 6, WHITE);
  centered(page, kicker, bold, 10, heroY + heroH - 35, BLUE);
  centered(page, "Hol dir deinen Stempel!", xbold, fit("Hol dir deinen Stempel!", xbold, 36, W - 2 * M - 40), heroY + heroH - 86, WHITE);
  centered(page, "Collect your stamp!", bold, 18, heroY + heroH - 112, hex("#dfe6ff"));
  const nameSize = fit(studio.name, bold, 18, W - 2 * M - 80);
  const nw = bold.widthOfTextAtSize(studio.name, nameSize) + 36;
  roundRect(page, (W - nw) / 2, heroY + 16, nw, nameSize + 18, (nameSize + 18) / 2, WHITE);
  centered(page, studio.name, bold, nameSize, heroY + 16 + 9 + nameSize * 0.18, INK);

  // QR code on a soft tinted card.
  const qrPng = await QRCode.toBuffer(url, { width: 1000, margin: 1, errorCorrectionLevel: "M", color: { dark: "#161b38", light: "#ffffff" } });
  const qr = await doc.embedPng(qrPng);
  const size = 200;
  const qy = heroY - 24 - size;
  roundRect(page, (W - size) / 2 - 20, qy - 20, size + 40, size + 40, 24, TINT);
  roundRect(page, (W - size) / 2 - 8, qy - 8, size + 16, size + 16, 14, WHITE);
  page.drawImage(qr, { x: (W - size) / 2, y: qy, width: size, height: size });

  // Steps
  const steps: [string, string][] = [
    ["QR-Code scannen", "Scan the QR code"],
    ["Challenge wählen", "Pick your challenge"],
    ["Stempel sammeln", "Collect your stamp"],
  ];
  const colW = (W - 2 * M) / 3;
  const sy = qy - 20 - 40;
  steps.forEach(([de, en], i) => {
    const cx = M + colW * i + colW / 2;
    page.drawCircle({ x: cx, y: sy + 8, size: 14, color: BLUE });
    const n = String(i + 1);
    page.drawText(n, { x: cx - xbold.widthOfTextAtSize(n, 14) / 2, y: sy + 3, size: 14, font: xbold, color: WHITE });
    page.drawText(de, { x: cx - bold.widthOfTextAtSize(de, 12) / 2, y: sy - 24, size: 12, font: bold, color: INK });
    page.drawText(en, { x: cx - reg.widthOfTextAtSize(en, 10) / 2, y: sy - 38, size: 10, font: reg, color: GREY });
  });
  centered(page, "1 Stempel pro Spot und Tag · 1 stamp per spot per day", reg, 9.5, sy - 58, GREY);

  // Brands that are live right now.
  const footH = 92;
  if (brands.length) {
    const label = "MIT DABEI · BRANDS ON BOARD";
    const by = footH + M + 22;
    const logo = 48;
    const cell = Math.min(80, (W - 2 * M) / brands.length);
    const rowW = cell * brands.length;
    centered(page, label, bold, 9, by + logo + 34, GREY);
    for (const [i, b] of brands.entries()) {
      const cx = (W - rowW) / 2 + cell * i + cell / 2;
      const img = await logoImage(doc, b.logo);
      roundRect(page, cx - logo / 2, by + 14, logo, logo, 10, TINT);
      if (img) page.drawImage(img, { x: cx - logo / 2, y: by + 14, width: logo, height: logo });
      else {
        const ab = b.name.slice(0, 2).toUpperCase();
        page.drawText(ab, { x: cx - xbold.widthOfTextAtSize(ab, 16) / 2, y: by + 14 + logo / 2 - 6, size: 16, font: xbold, color: BLUE });
      }
      let ns = 9;
      while (ns > 6 && reg.widthOfTextAtSize(b.name, ns) > cell - 6) ns -= 0.5;
      page.drawText(b.name, { x: cx - reg.widthOfTextAtSize(b.name, ns) / 2, y: by, size: ns, font: reg, color: INK });
    }
  }

  // Footer card: blue with the reward promise and a pink highlight pill.
  roundRect(page, M, M, W - 2 * M, footH, 22, INK);
  centered(page, "6 Stempel = dein Gutschein", xbold, 22, M + footH - 36, WHITE);
  centered(page, "6 stamps = a voucher from a brand you love", reg, 11, M + footH - 54, hex("#c9cfe6"));
  const pill = url.replace(/^https?:\/\//, "");
  const pw = reg.widthOfTextAtSize(pill, 8) + 20;
  roundRect(page, (W - pw) / 2, M + 12, pw, 16, 8, PINK);
  centered(page, pill, reg, 8, M + 17, WHITE);

  const bytes = await doc.save();
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="circuit-poster-${studio.slug}.pdf"`,
    },
  });
}
