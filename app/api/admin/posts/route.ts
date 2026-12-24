import { NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { requireAdmin } from "@/app/_lib/requireAdmin";

export type CreatePostRequestBody = {
  title: string;
  content: string;
  thumbnailImageKey: string;
  categoryIds: number[];
};

export type CreatePostResponseBody =
  | {
      id: number;
      title: string;
      content: string;
      thumbnailImageKey: string;
    }
  | {
      error: string;
    };

export const POST = async (request: Request) => {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      const responseBody: CreatePostResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const body: CreatePostRequestBody = await request.json();
    const { title, content, thumbnailImageKey, categoryIds } = body;

    if (!thumbnailImageKey) {
      const responseBody: CreatePostResponseBody = {
        error: "サムネイル画像を選んでください",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    if (!thumbnailImageKey.startsWith(`${process.env.BLOG_ADMIN_USER_ID}/`)) {
      const responseBody: CreatePostResponseBody = {
        error: "サムネイル画像が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        thumbnailImageKey,
          postCategories: {
            create: categoryIds.map((categoryId) => ({ categoryId })),
          },
      },
    });

    const responseBody: CreatePostResponseBody = {
      id: post.id,
      title: post.title,
      content: post.content,
      thumbnailImageKey: post.thumbnailImageKey,
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: CreatePostResponseBody = {
      error: "記事の作成に失敗しました",
    };

    return NextResponse.json(responseBody, { status: 500 });
  }
};
