import { NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";

export type CreatePostRequestBody = {
  title: string;
  content: string;
  thumbnailUrl: string;
  categoryIds: number[];
};

export type CreatePostResponseBody =
  | {
      id: number;
      title: string;
      content: string;
      thumbnailUrl: string;
    }
  | {
      error: string;
    };

export const POST = async (request: Request) => {
  try {
    const body: CreatePostRequestBody = await request.json();
    const { title, content, thumbnailUrl, categoryIds } = body;

    const post = await prisma.post.create({
      data: {
        title,
        content,
        thumbnailUrl,
          postCategories: {
            create: categoryIds.map((categoryId) => ({ categoryId })),
          },
      },
    });

    const responseBody: CreatePostResponseBody = {
      id: post.id,
      title: post.title,
      content: post.content,
      thumbnailUrl: post.thumbnailUrl,
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    const responseBody: CreatePostResponseBody = {
      error: error instanceof Error ? error.message : "予期しないエラーが発生しました",
    };

    return NextResponse.json(responseBody, { status: 500 });
  }
};
