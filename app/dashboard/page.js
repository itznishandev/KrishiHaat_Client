"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { getDashboardPathForRole } from "../lib/constants";

export default function DashboardRootRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace(getDashboardPathForRole(user.role));
    }
  }, [loading, user, router]);

  return null;
}
