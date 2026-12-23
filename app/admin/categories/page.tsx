"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";
import type {
  GetCategoriesResponseBody,
  GetCategoriesResponseCategory,
} from "@/app/api/admin/categories/route";

function CategoriesPage() {
  const { token } = useSupabaseSession();

  const [categories, setCategories] = useState<
    GetCategoriesResponseCategory[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      return;
    }

    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/admin/categories", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data: GetCategoriesResponseBody = await res.json();

        if (!res.ok || "error" in data) {
          setErrorMessage(
            "error" in data ? data.error : "カテゴリーの取得に失敗しました",
          );
          return;
        }

        setCategories(data.categories);
      } catch {
        setErrorMessage("カテゴリーの取得に失敗しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [token]);

  return (
    <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
      <h1 className="text-[1.4rem] font-bold mb-4">カテゴリー一覧</h1>

      <div className="mb-4">
        <Link className="text-blue-600 underline" href="/admin/categories/new">
          新規作成
        </Link>
      </div>

      {errorMessage && (
        <p className="text-red-500 text-sm mb-4">{errorMessage}</p>
      )}

      {isLoading ? (
        <p>読み込み中…</p>
      ) : categories.length === 0 && !errorMessage ? (
        <p>カテゴリーはまだありません</p>
      ) : (
        <ul>
          {categories.map((category) => (
            <li key={category.id} className="border-b border-gray-200 py-2">
              <Link
                className="text-blue-600 underline"
                href={`/admin/categories/${category.id}`}
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default CategoriesPage;
