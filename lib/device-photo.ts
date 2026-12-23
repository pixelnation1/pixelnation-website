import "server-only";
import sharp from "sharp";

// Decode and re-encode before delivery, dropping filenames and embedded metadata.
export async function normalizeDevicePhoto(value: unknown) {
  if (typeof value !== "string" || value.length > 700000 || !value.startsWith("/9j/") ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null;
  try {
    const image = sharp(Buffer.from(value, "base64"), { limitInputPixels: 1960000, failOn: "warning" });
    if ((await image.metadata()).format !== "jpeg") return null;
    const bytes = await image.rotate().resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 75 }).toBuffer();
    return bytes.length <= 525000 ? bytes.toString("base64") : null;
  } catch { return null; }
}
