import type { UploadFileResult } from "./storage-api";

const MOCK_DELAY = 300;

export async function uploadFile(
  file: File,
  _folder = "documents"
): Promise<UploadFileResult> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const url = URL.createObjectURL(file);

  return {
    id: "mock-file-" + Date.now(),
    url,
    file_name: file.name,
    size: file.size,
    content_type: file.type,
  };
}

export async function deleteFile(url: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  if (url.startsWith("blob:")) URL.revokeObjectURL(url);
}
