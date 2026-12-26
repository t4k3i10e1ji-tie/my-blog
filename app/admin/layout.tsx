"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSupabaseSession } from "@/app/_hooks/useSupabaseSession";
import { supabase } from "@/app/_lib/supabase";

function AdminLayout({ children }: LayoutProps<"/admin">) {
  const router = useRouter();
  const { session, isLoading } = useSupabaseSession();

  useEffect(() => {
    if (!isLoading && !session) {
      router.push("/sign_in");
    }
  }, [isLoading, session, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/sign_in");
  };

  if (isLoading || !session) {
    return (
      <div className="max-w-[960px] mx-auto p-[1.5rem_1rem]">
        <p>読み込み中…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-[960px] mx-auto p-[1rem_1rem_0] flex justify-end">
        <button
          className="text-blue-600 underline text-sm"
          type="button"
          onClick={handleSignOut}
        >
          ログアウト
        </button>
      </div>
      {children}
    </div>
  );
}

export default AdminLayout;
