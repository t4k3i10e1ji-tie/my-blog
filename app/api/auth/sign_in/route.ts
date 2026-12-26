import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/app/_lib/supabase/createClient";

export type SignInRequestBody = {
  email: string;
  password: string;
};

export type SignInResponse = {
  ok: true;
};

export const POST = async (request: NextRequest) => {
  const { email, password }: SignInRequestBody = await request.json();

  if (!email || !password) {
    return NextResponse.json(
      { message: "メールアドレスとパスワードを入力してください" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error(error);
    return NextResponse.json(
      { message: "ログインできませんでした。メールアドレスとパスワードを確認してください" },
      { status: 401 }
    );
  }

  return NextResponse.json({ ok: true });
};