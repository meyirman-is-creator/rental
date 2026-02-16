"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthRegisterRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/auth/registration");
  }, [router]);
  return null;
}
