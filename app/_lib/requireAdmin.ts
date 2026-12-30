import "server-only";
import { createClient } from "@/app/_lib/supabase/createClient";

export type RequireAdminError = {
  error: string;
  status: 401 | 403;
};

export type RequireAdminResult =
  | {
      error: null;
    }
  | RequireAdminError;

export const requireAdmin = async (): Promise<RequireAdminResult> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    if (error) {
      console.error(error);
    }
    return { error: "ログインが必要です", status: 401 };
  }

  if (data.user.id !== process.env.BLOG_ADMIN_USER_ID) {
    return { error: "管理者のみ利用できます", status: 403 };
  }

  return { error: null };
};
