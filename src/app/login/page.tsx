"use client";

import { useRouter } from "next/navigation";
import { LoginModal } from "@/components/auth/LoginModal";

export default function LoginPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-[#050913]">
      <LoginModal
        open
        onClose={() => router.push("/")}
        onOpenRegister={() => router.push("/register")}
      />
    </main>
  );
}
