import { createClient } from "@supabase/supabase-js";

const supabaseAdminAuthClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  },
);

export type RequireAdminError = {
  error: string;
  status: 401 | 403;
};

export type RequireAdminResult =
  | {
      error: null;
    }
  | RequireAdminError;

export const requireAdmin = async (request: Request): Promise<RequireAdminResult> => {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : null;

  if (!token) {
    return { error: "ログインが必要です", status: 401 };
  }

  const { data, error } = await supabaseAdminAuthClient.auth.getUser(token);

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
