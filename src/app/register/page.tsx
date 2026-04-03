"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RegisterModal } from "@/components/auth/RegisterModal";

export default function RegisterPage() {
  const router = useRouter();
  const [open, setOpen] = useState(true);

  return (
    <main className="min-h-screen bg-[#050913]">
      <RegisterModal
        open={open}
        onClose={() => {
          setOpen(false);
          router.push("/");
        }}
        onRegistered={() => setOpen(false)}
        onSwitchToLogin={() => router.push("/login")}
      />
    </main>
  );
}
