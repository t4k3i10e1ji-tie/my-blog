"use client";

import { useState } from "react";
import type {
  CreateCategoryRequestBody,
  CreateCategoryResponseBody,
} from "@/app/api/admin/categories/route";

function CategoryForm() {
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const body: CreateCategoryRequestBody = { name };
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data: CreateCategoryResponseBody = await res.json();

      if (!res.ok || "error" in data) {
        setErrorMessage(
          "error" in data ? data.error : "カテゴリーの作成に失敗しました",
        );
        return;
      }

      setName("");
      setSuccessMessage("保存しました");
    } catch {
      setErrorMessage("カテゴリーの作成に失敗しました");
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
        disabled={isSubmitting}
      >
        保存
      </button>
    </form>
  );
}

export default CategoryForm;
