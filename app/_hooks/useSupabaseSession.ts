"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/app/_lib/supabase";

export type UseSupabaseSessionResult = {
  session: Session | null;
  token: string | null;
  isLoading: boolean;
};

export const useSupabaseSession = (): UseSupabaseSessionResult => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (isMounted) {
        setSession(data.session);
        setIsLoading(false);
      }
    };

    fetchSession();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    session,
    token: session?.access_token ?? null,
    isLoading,
  };
};
