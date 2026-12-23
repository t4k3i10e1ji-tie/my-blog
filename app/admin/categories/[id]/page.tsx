"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CategoryForm from "@/app/admin/_components/CategoryForm";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";
import type {
  GetCategoryResponseBody,
  DeleteCategoryResponseBody,
} from "@/app/api/admin/categories/[id]/route";

function EditCategoryPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const { token } = useSupabaseSession();

  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadErrorMessage, setLoadErrorMessage] = useState("");
  const [deleteErrorMessage, setDeleteErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      return;
    }

    const fetchCategory = async () => {
      try {
        const res = await fetch(`/api/admin/categories/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data: GetCategoryResponseBody = await res.json();

        if (!res.ok || "error" in data) {
          setLoadErrorMessage(
            "error" in data ? data.error : "カテゴリーの取得に失敗しました",
          );
          return;
        }

        setName(data.name);
      } catch {
        setLoadErrorMessage("カテゴリーの取得に失敗しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategory();
  }, [id, token]);

  const handleDelete = async () => {
    if (!token) {
      return;
    }

    if (!confirm("このカテゴリーを削除しますか？")) {
      return;
    }

    setDeleteErrorMessage("");
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data: DeleteCategoryResponseBody = await res.json();

      if (!res.ok || "error" in data) {
        setDeleteErrorMessage(
          "error" in data ? data.error : "カテゴリーの削除に失敗しました",
        );
        return;
      }

      router.push("/admin/categories");
    } catch {
      setDeleteErrorMessage("カテゴリーの削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
      <h1 className="text-[1.4rem] font-bold mb-4">カテゴリーの編集</h1>

      {isLoading ? (
        <p>読み込み中…</p>
      ) : loadErrorMessage ? (
        <p className="text-red-500 text-sm">{loadErrorMessage}</p>
      ) : (
        <>
          <CategoryForm categoryId={Number(id)} initialName={name} />

          {deleteErrorMessage && (
            <p className="text-red-500 text-sm mt-4">{deleteErrorMessage}</p>
          )}

          <button
            className="mt-4 bg-red-600 text-white rounded px-4 py-2 disabled:opacity-50"
            type="button"
            onClick={handleDelete}
            disabled={isDeleting || !token}
          >
            削除
          </button>
        </>
      )}
    </div>
  );
}

export default EditCategoryPage;
