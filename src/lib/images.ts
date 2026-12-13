import "server-only";

// Shrinks an uploaded or downloaded image and returns it as a data URL (WebP).
// Falls back to the original bytes if the image can't be processed (e.g. SVG or a broken file).
export async function toDataUrl(buf: Buffer, type: string, maxWidth: number, maxBytes = 900_000): Promise<string | null> {
  if (type === "image/svg+xml") return buf.length <= maxBytes ? `data:${type};base64,${buf.toString("base64")}` : null;
  try {
    const sharp = (await import("sharp")).default;
    // Step down quality and size until the image fits (very detailed photos compress badly).
    for (const [q, w] of [[80, maxWidth], [65, maxWidth], [60, Math.round(maxWidth * 0.75)], [50, Math.round(maxWidth * 0.5)]]) {
      const out = await sharp(buf).rotate().resize({ width: w, height: w, fit: "inside", withoutEnlargement: true }).webp({ quality: q }).toBuffer();
      if (out.length <= maxBytes) return `data:image/webp;base64,${out.toString("base64")}`;
    }
  } catch (e) {
    console.error("image resize failed", e);
  }
  return buf.length <= maxBytes ? `data:${type || "image/jpeg"};base64,${buf.toString("base64")}` : null;
}

// Reads an image from a form field (max 4 MB raw) and returns a resized data URL.
export async function formImage(file: FormDataEntryValue | null, maxWidth: number): Promise<string | null> {
  if (!file || typeof file !== "object" || !("arrayBuffer" in file) || file.size === 0) return null;
  if (file.size > 4_200_000) throw new Error("Image too large");
  if (!file.type.startsWith("image/")) throw new Error("Not an image");
  const url = await toDataUrl(Buffer.from(await file.arrayBuffer()), file.type, maxWidth);
  if (!url) throw new Error("Image too large");
  return url;
}

// Serves a stored data URL as an image response.
export function dataUrlResponse(dataUrl: string | null | undefined) {
  const m = dataUrl?.match(/^data:([^;]+);base64,(.*)$/);
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(m[2], "base64")), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
