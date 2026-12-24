import { supabase } from "@/app/_lib/supabase";

const BUCKET_NAME = "post_thumbnail";
const MAX_FILE_SIZE = 3 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MIME_TYPE_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type UploadThumbnailResult = {
  key: string;
  publicUrl: string;
};

export const uploadThumbnail = async (
  file: File,
): Promise<UploadThumbnailResult> => {
  if (!ALLOWED_MIME_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE) {
    throw new Error("JPEG・PNG・WebPの3MB以下の画像を選んでください");
  }

  const { data, error: getUserError } = await supabase.auth.getUser();
  if (getUserError || !data.user) {
    throw new Error("ログインが必要です");
  }

  const extension = MIME_TYPE_TO_EXTENSION[file.type];
  const key = `${data.user.id}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(key, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    throw new Error("画像のアップロードに失敗しました");
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(key);

  return { key, publicUrl };
};

export const getThumbnailUrl = (key: string): string => {
  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(key);

  return publicUrl;
};
