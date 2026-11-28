"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Status = "PENDING" | "CONFIRMED" | "CANCELLED";

export default function BookingActions({ id, status }: { id: string; status: Status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function update(next: Status) {
    if (next === "CANCELLED" && !confirm("Annullare questa prenotazione?")) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy(false);
    if (!res.ok) {
      setError("Aggiornamento non riuscito");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
      {status !== "CONFIRMED" && (
        <button onClick={() => update("CONFIRMED")} disabled={busy} className="btn-primary !px-4 !py-2">
          Conferma
        </button>
      )}
      {status !== "CANCELLED" && (
        <button onClick={() => update("CANCELLED")} disabled={busy} className="btn-ghost !px-4 !py-2">
          Annulla
        </button>
      )}
      {status === "CANCELLED" && (
        <button onClick={() => update("PENDING")} disabled={busy} className="btn-ghost !px-4 !py-2">
          Ripristina
        </button>
      )}
      {error && <p className="w-full text-sm text-red-700">{error}</p>}
    </div>
  );
}
