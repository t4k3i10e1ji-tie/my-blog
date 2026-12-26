import type { UploadThumbnailResponseBody } from "@/app/api/admin/uploads/route";

export type UploadThumbnailResult = {
  key: string;
  publicUrl: string;
};

export const uploadThumbnail = async (
  file: File,
): Promise<UploadThumbnailResult> => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/admin/uploads", {
    method: "POST",
    body: formData,
  });

  const data: UploadThumbnailResponseBody = await res.json();

  if (!res.ok || "error" in data) {
    throw new Error(
      "error" in data ? data.error : "画像のアップロードに失敗しました",
    );
  }

  return data;
};
