import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/app/_lib/supabase/createClient";

export type SignUpRequestBody = {
  email: string;
  password: string;
};

export type SignUpResponse = {
  ok: true;
};

export const POST = async (request: NextRequest) => {
  const { email, password }: SignUpRequestBody = await request.json();

  if (!email || !password) {
    return NextResponse.json(
      { message: "メールアドレスとパスワードを入力してください" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    console.error(error);
    return NextResponse.json(
      { message: "登録できませんでした" },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
};