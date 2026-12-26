const BUCKET_NAME = "post_thumbnail";

export const getThumbnailPublicUrl = (key: string): string =>
  `${process.env.SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/${key}`;
