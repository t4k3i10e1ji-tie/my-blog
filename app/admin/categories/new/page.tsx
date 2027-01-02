"use client";

import CategoryForm from "@/app/admin/_components/CategoryForm";

function NewCategoryPage() {
  return (
    <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
      <h1 className="text-[1.4rem] font-bold mb-4">カテゴリーの新規作成</h1>
      <CategoryForm />
    </div>
  );
}

export default NewCategoryPage;
