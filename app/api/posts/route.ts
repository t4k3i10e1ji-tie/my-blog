import { NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";

export type GetPostsResponseCategory = {
  id: number;
  name: string;
};

export type GetPostsResponsePost = {
  id: number;
  title: string;
  content: string;
  thumbnailImageKey: string;
  createdAt: string;
  updatedAt: string;
  categories: GetPostsResponseCategory[];
};

export type GetPostsResponseBody =
  | {
      posts: GetPostsResponsePost[];
    }
  | {
      error: string;
    };

export const GET = async () => {
  try {
    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        postCategories: {
          include: {
            category: true,
          },
        },
      },
    });

    const responseBody: GetPostsResponseBody = {
      posts: posts.map((post) => ({
        id: post.id,
        title: post.title,
        content: post.content,
        thumbnailImageKey: post.thumbnailImageKey,
        createdAt: post.createdAt.toISOString(),
        updatedAt: post.updatedAt.toISOString(),
        categories: post.postCategories.map((postCategory) => ({
          id: postCategory.category.id,
          name: postCategory.category.name,
        })),
      })),
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: GetPostsResponseBody = {
      error: "記事の取得に失敗しました",
    };

    return NextResponse.json(responseBody, { status: 500 });
  }
};
