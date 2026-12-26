"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/_lib/supabase";

function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage("メールアドレスかパスワードが違います");
        return;
      }

      router.push("/admin/posts");
    } catch {
      setErrorMessage("メールアドレスかパスワードが違います");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
      <h1 className="text-[1.4rem] font-bold mb-4">ログイン</h1>

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <label className="block mb-1" htmlFor="email">
            メールアドレス
          </label>
          <input
            className="w-full border border-gray-300 rounded p-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            id="email"
            disabled={isSubmitting}
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1" htmlFor="password">
            パスワード
          </label>
          <input
            className="w-full border border-gray-300 rounded p-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            id="password"
            disabled={isSubmitting}
          />
        </div>

        {errorMessage && (
          <p className="text-red-500 text-sm mb-4">{errorMessage}</p>
        )}

        <button
          className="bg-gray-800 text-white rounded px-4 py-2 disabled:opacity-50"
          type="submit"
          disabled={isSubmitting}
        >
          ログイン
        </button>
      </form>
    </div>
  );
}

export default SignInPage;
