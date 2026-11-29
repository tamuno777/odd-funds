"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { initMixpanel, identifyUser, resetMixpanel } from "@/lib/mixpanel";

export default function MixpanelProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const identifiedUserId = useRef<string | null>(null);

  useEffect(() => {
    initMixpanel();
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      // Prefer database user ID; fallback to email only if id isn't exposed in session callback yet
      const uid = (session.user as { id?: string }).id || session.user.email;
      if (uid && identifiedUserId.current !== uid) {
        identifyUser(uid);
        identifiedUserId.current = uid;
      }
    } else if (status === "unauthenticated" && identifiedUserId.current) {
      resetMixpanel();
      identifiedUserId.current = null;
    }
  }, [session, status]);

  return <>{children}</>;
}