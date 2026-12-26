import { NextResponse } from "next/server";
import { createClient } from "@/app/_lib/supabase/createClient";

export type SignOutResponse = {
  ok: true;
};

export const POST = async () => {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error(error);
    return NextResponse.json(
      { message: "ログアウトできませんでした" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
};