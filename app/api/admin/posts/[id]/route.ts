import { NextResponse } from "next/server";
import { Prisma } from "@/app/_generated/prisma/client";
import { prisma } from "@/app/_lib/prisma";
import { requireAdmin } from "@/app/_lib/requireAdmin";

type RouteParams = {
  params: Promise<{ id: string }>;
};

const isRecordNotFoundError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";

export type UpdatePostRequestBody = {
  title: string;
  content: string;
  thumbnailImageKey: string;
  categoryIds: number[];
};

export type UpdatePostResponseBody =
  | {
      id: number;
      title: string;
      content: string;
      thumbnailImageKey: string;
    }
  | {
      error: string;
    };

export const PUT = async (request: Request, { params }: RouteParams) => {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      const responseBody: UpdatePostResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const { id } = await params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      const responseBody: UpdatePostResponseBody = {
        error: "id が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const postId = Number(id);
    const body: UpdatePostRequestBody = await request.json();
    const { title, content, thumbnailImageKey, categoryIds } = body;

    if (!thumbnailImageKey) {
      const responseBody: UpdatePostResponseBody = {
        error: "サムネイル画像を選んでください",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    if (!thumbnailImageKey.startsWith(`${process.env.BLOG_ADMIN_USER_ID}/`)) {
      const responseBody: UpdatePostResponseBody = {
        error: "サムネイル画像が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const [post] = await prisma.$transaction([
      prisma.post.update({
        where: { id: postId },
        data: { title, content, thumbnailImageKey },
      }),
      prisma.postCategory.deleteMany({
        where: { postId },
      }),
      prisma.postCategory.createMany({
        data: categoryIds.map((categoryId) => ({ postId, categoryId })),
      }),
    ]);

    const responseBody: UpdatePostResponseBody = {
      id: post.id,
      title: post.title,
      content: post.content,
      thumbnailImageKey: post.thumbnailImageKey,
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    if (isRecordNotFoundError(error)) {
      const responseBody: UpdatePostResponseBody = {
        error: "記事が見つかりません",
      };
      return NextResponse.json(responseBody, { status: 404 });
    }

    const responseBody: UpdatePostResponseBody = {
      error: "記事の更新に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};

export type DeletePostResponseBody =
  | {
      message: string;
    }
  | {
      error: string;
    };

export const DELETE = async (request: Request, { params }: RouteParams) => {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      const responseBody: DeletePostResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const { id } = await params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      const responseBody: DeletePostResponseBody = {
        error: "id が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const postId = Number(id);

    await prisma.post.delete({
      where: { id: postId },
    });

    const responseBody: DeletePostResponseBody = {
      message: "削除しました",
    };
    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    if (isRecordNotFoundError(error)) {
      const responseBody: DeletePostResponseBody = {
        error: "記事が見つかりません",
      };
      return NextResponse.json(responseBody, { status: 404 });
    }

    const responseBody: DeletePostResponseBody = {
      error: "記事の削除に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};
