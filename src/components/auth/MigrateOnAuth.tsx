"use client";

import { useEffect } from "react";
import { migrateLocalDataToUser } from "@/lib/auth/migrate-local";
import { useAuthUser } from "@/hooks/useAuthUser";

export function MigrateOnAuth() {
  const { userId, loading } = useAuthUser();

  useEffect(() => {
    if (loading || !userId) return;
    migrateLocalDataToUser(userId).catch(console.error);
  }, [userId, loading]);

  return null;
}
