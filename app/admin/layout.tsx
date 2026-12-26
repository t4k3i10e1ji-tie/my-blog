"use client";

import { useRouter } from "next/navigation";

function AdminLayout({ children }: LayoutProps<"/admin">) {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      const res = await fetch("/api/auth/sign_out", { method: "POST" });

      if (!res.ok) {
        const { message } = await res.json();
        alert(message);
        return;
      }

      router.push("/sign_in");
    } catch {
      alert("通信に失敗しました。もう一度お試しください");
    }
  };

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