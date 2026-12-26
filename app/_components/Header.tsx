"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { GetMeResponse } from "@/app/api/auth/me/route";

function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<GetMeResponse["user"]>(null);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data: GetMeResponse = await res.json();
        setUser(data.user);
      } catch {
        setUser(null);
      }
    };

    fetchMe();
  }, [pathname]);

  const handleSignOut = async () => {
    try {
      const res = await fetch("/api/auth/sign_out", { method: "POST" });

      if (!res.ok) {
        const { message } = await res.json();
        alert(message);
        return;
      }

      setUser(null);
      router.push("/sign_in");
    } catch {
      alert("通信に失敗しました。もう一度お試しください");
    }
  };

  return (
    <header className="bg-[#333333] flex justify-between p-[16px_24px] text-white font-semibold">
      <Link href="/">Blog</Link>
      <div className="flex gap-6">
        <Link href="/contact">お問い合わせ</Link>
        {user ? (
          <button type="button" onClick={handleSignOut}>
            ログアウト
          </button>
        ) : (
          <Link href="/sign_in">ログイン</Link>
        )}
      </div>
    </header>
  );
}

export default Header;