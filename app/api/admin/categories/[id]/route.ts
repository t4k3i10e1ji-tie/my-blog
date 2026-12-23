import { NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { requireAdmin } from "@/app/_lib/requireAdmin";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export type GetCategoryResponseBody =
  | {
      id: number;
      name: string;
      createdAt: string;
      updatedAt: string;
    }
  | {
      error: string;
    };

export const GET = async (request: Request, { params }: RouteParams) => {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      const responseBody: GetCategoryResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const { id } = await params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      const responseBody: GetCategoryResponseBody = {
        error: "id が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const category = await prisma.category.findUnique({
      where: { id: Number(id) },
    });

    if (!category) {
      const responseBody: GetCategoryResponseBody = {
        error: "カテゴリーが見つかりません",
      };
      return NextResponse.json(responseBody, { status: 404 });
    }

    const responseBody: GetCategoryResponseBody = {
      id: category.id,
      name: category.name,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: GetCategoryResponseBody = {
      error: "カテゴリーの取得に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};

export type UpdateCategoryRequestBody = {
  name: string;
};

export type UpdateCategoryResponseBody =
  | {
      id: number;
      name: string;
      createdAt: string;
      updatedAt: string;
    }
  | {
      error: string;
    };

export const PUT = async (request: Request, { params }: RouteParams) => {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      const responseBody: UpdateCategoryResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const { id } = await params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      const responseBody: UpdateCategoryResponseBody = {
        error: "id が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const categoryId = Number(id);
    const body: UpdateCategoryRequestBody = await request.json();
    const { name } = body;

    if (!name || !name.trim()) {
      const responseBody: UpdateCategoryResponseBody = {
        error: "カテゴリー名を入力してください",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      const responseBody: UpdateCategoryResponseBody = {
        error: "カテゴリーが見つかりません",
      };
      return NextResponse.json(responseBody, { status: 404 });
    }

    const category = await prisma.category.update({
      where: { id: categoryId },
      data: { name },
    });

    const responseBody: UpdateCategoryResponseBody = {
      id: category.id,
      name: category.name,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: UpdateCategoryResponseBody = {
      error: "カテゴリーの更新に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};

export type DeleteCategoryResponseBody =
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
      const responseBody: DeleteCategoryResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const { id } = await params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      const responseBody: DeleteCategoryResponseBody = {
        error: "id が正しくありません",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const categoryId = Number(id);

    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      const responseBody: DeleteCategoryResponseBody = {
        error: "カテゴリーが見つかりません",
      };
      return NextResponse.json(responseBody, { status: 404 });
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    const responseBody: DeleteCategoryResponseBody = {
      message: "削除しました",
    };
    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: DeleteCategoryResponseBody = {
      error: "カテゴリーの削除に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};
