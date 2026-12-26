"use client";

import { useState } from "react";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";
import type {
  CreateCategoryRequestBody,
  CreateCategoryResponseBody,
} from "@/app/api/admin/categories/route";
import type {
  UpdateCategoryRequestBody,
  UpdateCategoryResponseBody,
} from "@/app/api/admin/categories/[id]/route";

type CategoryFormProps = {
  categoryId?: number;
  initialName?: string;
};

function CategoryForm({ categoryId, initialName = "" }: CategoryFormProps) {
  const isEditing = categoryId !== undefined;

  const { token } = useSupabaseSession();

  const [name, setName] = useState(initialName);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!token) {
      return;
    }

    setSuccessMessage("");
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const body: CreateCategoryRequestBody | UpdateCategoryRequestBody = {
        name,
      };
      const res = await fetch(
        isEditing ? `/api/admin/categories/${categoryId}` : "/api/admin/categories",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        },
      );

      const data: CreateCategoryResponseBody | UpdateCategoryResponseBody =
        await res.json();

      if (!res.ok || "error" in data) {
        setErrorMessage(
          "error" in data
            ? data.error
            : isEditing
              ? "カテゴリーの更新に失敗しました"
              : "カテゴリーの作成に失敗しました",
        );
        return;
      }

      if (!isEditing) {
        setName("");
      }
      setSuccessMessage("保存しました");
    } catch {
      setErrorMessage(
        isEditing
          ? "カテゴリーの更新に失敗しました"
          : "カテゴリーの作成に失敗しました",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-4">
        <label className="block mb-1" htmlFor="name">
          カテゴリー名
        </label>
        <input
          className="w-full border border-gray-300 rounded p-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          type="text"
          id="name"
          disabled={isSubmitting}
        />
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

export default CategoryForm;
