"use client";

import { useEffect, useState } from "react";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";
import type {
  CreatePostRequestBody,
  CreatePostResponseBody,
} from "@/app/api/admin/posts/route";
import type {
  UpdatePostRequestBody,
  UpdatePostResponseBody,
} from "@/app/api/admin/posts/[id]/route";
import type {
  GetCategoriesResponseBody,
  GetCategoriesResponseCategory,
} from "@/app/api/admin/categories/route";

type PostFormProps = {
  postId?: number;
  initialTitle?: string;
  initialContent?: string;
  initialThumbnailUrl?: string;
  initialCategoryIds?: number[];
};

function PostForm({
  postId,
  initialTitle = "",
  initialContent = "",
  initialThumbnailUrl = "",
  initialCategoryIds = [],
}: PostFormProps) {
  const isEditing = postId !== undefined;

  const { token } = useSupabaseSession();

  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [thumbnailUrl, setThumbnailUrl] = useState(initialThumbnailUrl);
  const [selectedCategoryIds, setSelectedCategoryIds] =
    useState<number[]>(initialCategoryIds);

  const [categories, setCategories] = useState<
    GetCategoriesResponseCategory[]
  >([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoriesErrorMessage, setCategoriesErrorMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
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
          setCategoriesErrorMessage(
            "error" in data ? data.error : "カテゴリーの取得に失敗しました",
          );
          return;
        }

        setCategories(data.categories);
      } catch {
        setCategoriesErrorMessage("カテゴリーの取得に失敗しました");
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, [token]);

  const handleCategoryChange = (categoryId: number, checked: boolean) => {
    setSelectedCategoryIds((prev) =>
      checked ? [...prev, categoryId] : prev.filter((id) => id !== categoryId),
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!token) {
      return;
    }

    setSuccessMessage("");
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const body: CreatePostRequestBody | UpdatePostRequestBody = {
        title,
        content,
        thumbnailUrl,
        categoryIds: selectedCategoryIds,
      };
      const res = await fetch(
        isEditing ? `/api/admin/posts/${postId}` : "/api/admin/posts",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        },
      );

      const data: CreatePostResponseBody | UpdatePostResponseBody =
        await res.json();

      if (!res.ok || "error" in data) {
        setErrorMessage(
          "error" in data
            ? data.error
            : isEditing
              ? "記事の更新に失敗しました"
              : "記事の作成に失敗しました",
        );
        return;
      }

      if (!isEditing) {
        setTitle("");
        setContent("");
        setThumbnailUrl("");
        setSelectedCategoryIds([]);
      }
      setSuccessMessage("保存しました");
    } catch {
      setErrorMessage(
        isEditing ? "記事の更新に失敗しました" : "記事の作成に失敗しました",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-4">
        <label className="block mb-1" htmlFor="title">
          タイトル
        </label>
        <input
          className="w-full border border-gray-300 rounded p-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          type="text"
          id="title"
          disabled={isSubmitting}
        />
      </div>

      <div className="mb-4">
        <label className="block mb-1" htmlFor="content">
          本文
        </label>
        <textarea
          className="w-full border border-gray-300 rounded p-2"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          id="content"
          rows={10}
          disabled={isSubmitting}
        />
      </div>

      <div className="mb-4">
        <label className="block mb-1" htmlFor="thumbnailUrl">
          サムネイルURL
        </label>
        <input
          className="w-full border border-gray-300 rounded p-2"
          value={thumbnailUrl}
          onChange={(e) => setThumbnailUrl(e.target.value)}
          type="text"
          id="thumbnailUrl"
          disabled={isSubmitting}
        />
      </div>

      <div className="mb-4">
        <span className="block mb-1">カテゴリー</span>

        {categoriesErrorMessage && (
          <p className="text-red-500 text-sm mb-2">{categoriesErrorMessage}</p>
        )}

        {isLoadingCategories ? (
          <p>読み込み中…</p>
        ) : (
          categories.map((category) => (
            <label key={category.id} className="block">
              <input
                type="checkbox"
                checked={selectedCategoryIds.includes(category.id)}
                onChange={(e) =>
                  handleCategoryChange(category.id, e.target.checked)
                }
                disabled={isSubmitting}
              />
              <span className="ml-2">{category.name}</span>
            </label>
          ))
        )}
      </div>

      {errorMessage && (
        <p className="text-red-500 text-sm mb-4">{errorMessage}</p>
      )}
      {successMessage && (
        <p className="text-green-600 text-sm mb-4">{successMessage}</p>
      )}

      <button
        className="bg-gray-800 text-white rounded px-4 py-2 disabled:opacity-50"
        type="submit"
        disabled={isSubmitting || !token}
      >
        保存
      </button>
    </form>
  );
}

export default PostForm;
