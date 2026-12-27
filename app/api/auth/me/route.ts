import { NextResponse } from "next/server";
import { createClient } from "@/app/_lib/supabase/createClient";

export type GetMeResponse = {
  user: { id: string; email: string | null } | null;
};

export const GET = async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: { id: data.user.id, email: data.user.email ?? null },
  });
};