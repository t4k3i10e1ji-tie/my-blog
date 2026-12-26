"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type {
  GetPostsResponseBody,
  GetPostsResponsePost,
} from "@/app/api/posts/route";

function PostsPage() {
  const [posts, setPosts] = useState<GetPostsResponsePost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/posts");
        const data: GetPostsResponseBody = await res.json();

        if (!res.ok || "error" in data) {
          setErrorMessage(
            "error" in data ? data.error : "記事の取得に失敗しました",
          );
          return;
        }

        setPosts(data.posts);
      } catch {
        setErrorMessage("記事の取得に失敗しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
      <h1 className="text-[1.4rem] font-bold mb-4">記事一覧</h1>

      <div className="mb-4">
        <Link className="text-blue-600 underline" href="/admin/posts/new">
          新規作成
        </Link>
      </div>

      {errorMessage && (
        <p className="text-red-500 text-sm mb-4">{errorMessage}</p>
      )}

      {isLoading ? (
        <p>読み込み中…</p>
      ) : posts.length === 0 && !errorMessage ? (
        <p>記事はまだありません</p>
      ) : (
        <ul>
          {posts.map((post) => (
            <li key={post.id} className="border-b border-gray-200 py-2">
              <Link
                className="text-blue-600 underline"
                href={`/admin/posts/${post.id}`}
              >
                {post.title}
              </Link>
              <div className="text-sm text-gray-600">
                {new Date(post.createdAt).toLocaleDateString("ja-JP")}
                {post.categories.length > 0 &&
                  ` / ${post.categories
                    .map((category) => category.name)
                    .join("、")}`}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default PostsPage;
