import { NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";

export type ContactRequestBody = {
  name: string;
  email: string;
  message: string;
};

export const POST = async (request: Request) => {
  try {
    const body: ContactRequestBody = await request.json();
    const { name, email, message } = body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "お名前・メールアドレス・本文を入力してください" },
        { status: 400 },
      );
    }

    await prisma.contact.create({
      data: { name, email, message },
    });

    return NextResponse.json({ message: "OK" });
  } catch (error) {
    console.error("お問い合わせの保存に失敗しました:", error);
    return NextResponse.json(
      { error: "お問い合わせの送信に失敗しました" },
      { status: 500 },
    );
  }
};