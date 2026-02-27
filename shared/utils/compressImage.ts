import imageCompression from "browser-image-compression";

const COMPRESSION_OPTIONS = {
  maxSizeMB: 0.7,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  fileType: "image/jpeg" as const,
  initialQuality: 0.88,
  preserveExif: false,
};

export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  const compressed = await imageCompression(file, COMPRESSION_OPTIONS);
  if (compressed.size >= file.size) return file;
  return compressed;
}
