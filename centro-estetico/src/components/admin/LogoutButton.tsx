"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button onClick={() => signOut({ callbackUrl: "/admin/login" })} className="text-ink/70 hover:text-ink">
      Esci
    </button>
  );
}
