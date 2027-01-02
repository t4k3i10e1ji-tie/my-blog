"use client";

import PostForm from "@/app/admin/_components/PostForm";

function NewPostPage() {
  return (
    <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
      <h1 className="text-[1.4rem] font-bold mb-4">記事の新規作成</h1>
      <PostForm />
    </div>
  );
}

export default NewPostPage;
