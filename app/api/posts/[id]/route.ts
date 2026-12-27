import { NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { getThumbnailPublicUrl } from "@/app/_lib/thumbnailUrl";

export type GetPostResponseCategory = {
  id: number;
  name: string;
};

export type GetPostResponsePost = {
  id: number;
  title: string;
  content: string;
  thumbnailImageKey: string;
  thumbnailImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  categories: GetPostResponseCategory[];
};

export type GetPostResponseBody =
  | GetPostResponsePost
  | {
      error: string;
    };

type RouteParams = {
  params: Promise<{ id: string }>;
};

export const GET = async (_request: Request, { params }: RouteParams) => {
  try {
    const { id } = await params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      const responseBody: GetPostResponseBody = {
        error: "id が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const post = await prisma.post.findUnique({
      where: { id: Number(id) },
      include: {
        postCategories: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!post) {
      const responseBody: GetPostResponseBody = {
        error: "記事が見つかりません",
      };
      return NextResponse.json(responseBody, { status: 404 });
    }

    const responseBody: GetPostResponseBody = {
      id: post.id,
      title: post.title,
      content: post.content,
      thumbnailImageKey: post.thumbnailImageKey,
      thumbnailImageUrl: post.thumbnailImageKey
        ? getThumbnailPublicUrl(post.thumbnailImageKey)
        : null,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
      categories: post.postCategories.map((postCategory) => ({
        id: postCategory.category.id,
        name: postCategory.category.name,
      })),
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: GetPostResponseBody = {
      error: "記事の取得に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};
