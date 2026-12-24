"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PostForm from "@/app/admin/_components/PostForm";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";
import type { GetPostResponseBody } from "@/app/api/posts/[id]/route";
import type { DeletePostResponseBody } from "@/app/api/admin/posts/[id]/route";

function EditPostPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const { token } = useSupabaseSession();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [thumbnailImageKey, setThumbnailImageKey] = useState("");
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadErrorMessage, setLoadErrorMessage] = useState("");
  const [deleteErrorMessage, setDeleteErrorMessage] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts/${id}`);
        const data: GetPostResponseBody = await res.json();

        if (!res.ok || "error" in data) {
          setLoadErrorMessage(
            "error" in data ? data.error : "記事の取得に失敗しました",
          );
          return;
        }

        setTitle(data.title);
        setContent(data.content);
        setThumbnailImageKey(data.thumbnailImageKey);
        setCategoryIds(data.categories.map((category) => category.id));
      } catch {
        setLoadErrorMessage("記事の取得に失敗しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleDelete = async () => {
    if (!token) {
      return;
    }

    if (!confirm("この記事を削除しますか？")) {
      return;
    }

    setDeleteErrorMessage("");
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data: DeletePostResponseBody = await res.json();

      if (!res.ok || "error" in data) {
        setDeleteErrorMessage(
          "error" in data ? data.error : "記事の削除に失敗しました",
        );
        return;
      }

      router.push("/admin/posts");
    } catch {
      setDeleteErrorMessage("記事の削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
      <h1 className="text-[1.4rem] font-bold mb-4">記事の編集</h1>

      {isLoading ? (
        <p>読み込み中…</p>
      ) : loadErrorMessage ? (
        <p className="text-red-500 text-sm">{loadErrorMessage}</p>
      ) : (
        <>
          <PostForm
            postId={Number(id)}
            initialTitle={title}
            initialContent={content}
            initialThumbnailImageKey={thumbnailImageKey}
            initialCategoryIds={categoryIds}
          />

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

export default EditPostPage;
