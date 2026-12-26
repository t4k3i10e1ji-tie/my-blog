import { NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { requireAdmin } from "@/app/_lib/requireAdmin";

export type GetCategoriesResponseCategory = {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type GetCategoriesResponseBody =
  | {
      categories: GetCategoriesResponseCategory[];
    }
  | {
      error: string;
    };

export const GET = async (request: Request) => {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      const responseBody: GetCategoriesResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const categories = await prisma.category.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    const responseBody: GetCategoriesResponseBody = {
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        createdAt: category.createdAt.toISOString(),
        updatedAt: category.updatedAt.toISOString(),
      })),
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: GetCategoriesResponseBody = {
      error: "カテゴリーの取得に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};

export type CreateCategoryRequestBody = {
  name: string;
};

export type CreateCategoryResponseBody =
  | {
      id: number;
      name: string;
      createdAt: string;
      updatedAt: string;
    }
  | {
      error: string;
    };

export const POST = async (request: Request) => {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      const responseBody: CreateCategoryResponseBody = { error: adminCheck.error };
      return NextResponse.json(responseBody, { status: adminCheck.status });
    }

    const body: CreateCategoryRequestBody = await request.json();
    const { name } = body;

    if (!name || !name.trim()) {
      const responseBody: CreateCategoryResponseBody = {
        error: "カテゴリー名を入力してください",
      };
      return NextResponse.json(responseBody, { status: 400 });
    }

    const category = await prisma.category.create({
      data: { name },
    });

    const responseBody: CreateCategoryResponseBody = {
      id: category.id,
      name: category.name,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    console.error(error);

    const responseBody: CreateCategoryResponseBody = {
      error: "カテゴリーの作成に失敗しました",
    };
    return NextResponse.json(responseBody, { status: 500 });
  }
};
