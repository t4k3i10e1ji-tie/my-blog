import { NextResponse } from "next/server";
import { requireAdmin } from "@/app/_lib/requireAdmin";
import { createClient } from "@/app/_lib/supabase/createClient";
import { getThumbnailPublicUrl } from "@/app/_lib/thumbnailUrl";

const BUCKET_NAME = "post_thumbnail";
const MAX_FILE_SIZE = 3 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MIME_TYPE_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type UploadThumbnailResponseBody =
  | {
      key: string;
      publicUrl: string;
    }
  | {
      error: string;
    };

export const POST = async (request: Request) => {
  try {
    const adminCheck = await requireAdmin();
    if (adminCheck.error) {
      const responseBody: UploadThumbnailResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (
      !(file instanceof File) ||
      !ALLOWED_MIME_TYPES.includes(file.type) ||
      file.size > MAX_FILE_SIZE
    ) {
      const responseBody: UploadThumbnailResponseBody = {
        error: "JPEG・PNG・WebPの3MB以下の画像を選んでください",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const extension = MIME_TYPE_TO_EXTENSION[file.type];
    const key = `${process.env.BLOG_ADMIN_USER_ID}/${crypto.randomUUID()}.${extension}`;

    const supabase = await createClient();
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(key, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      console.error(uploadError);

      const responseBody: UploadThumbnailResponseBody = {
        error: "画像のアップロードに失敗しました",
      };
      return NextResponse.json(responseBody, { status: 500 });
    }

    const responseBody: UploadThumbnailResponseBody = {
      key,
      publicUrl: getThumbnailPublicUrl(key),
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: UploadThumbnailResponseBody = {
      error: "画像のアップロードに失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};
