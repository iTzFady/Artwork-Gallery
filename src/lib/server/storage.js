import path from "path";
import { mkdir, writeFile, unlink } from "fs/promises";
import { randomUUID } from "crypto";
import { safeFileName } from "./api";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];
const MAX_BYTES = 10 * 1024 * 1024; // 10MB

function useBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function getUploadRoot() {
  return UPLOAD_ROOT;
}

function makeFileName(file) {
  const ext = path.extname(safeFileName(file.name || "")) || ".jpg";
  return `${Date.now()}-${randomUUID().slice(0, 8)}${ext.toLowerCase()}`;
}

function validateFile(file) {
  if (!file || typeof file === "string" || !file.size) {
    throw new Error("No file provided");
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Only image files (JPG, PNG, WEBP, GIF, AVIF) are allowed");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be 10MB or smaller");
  }
}

export async function saveUpload(file, folder) {
  validateFile(file);
  const filename = makeFileName(file);

  if (useBlob()) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`${folder}/${filename}`, file, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: false,
    });
    return blob.url;
  }

  const dir = path.join(UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });
  const fullPath = path.join(dir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer);
  return `/api/uploads/${folder}/${filename}`;
}

export async function deleteUpload(publicPath) {
  if (!publicPath || typeof publicPath !== "string") return;

  // Vercel Blob URL
  if (
    publicPath.startsWith("https://") &&
    publicPath.includes(".blob.vercel-storage.com/")
  ) {
    if (!useBlob()) return;
    try {
      const { del } = await import("@vercel/blob");
      await del(publicPath);
    } catch {
      // ignore missing/failed blob deletes
    }
    return;
  }

  // Local disk upload
  const prefix = "/api/uploads/";
  if (!publicPath.startsWith(prefix)) return;
  const relative = publicPath.slice(prefix.length);
  const fullPath = path.join(UPLOAD_ROOT, relative);
  const normalizedRoot = path.resolve(UPLOAD_ROOT);
  const normalizedFull = path.resolve(fullPath);
  if (!normalizedFull.startsWith(normalizedRoot + path.sep)) return;
  try {
    await unlink(normalizedFull);
  } catch {
    // ignore missing files
  }
}
