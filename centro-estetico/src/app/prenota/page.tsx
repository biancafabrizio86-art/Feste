import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";
import { getActiveTreatments, groupByCategory } from "@/lib/treatments";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Prenota un trattamento" };

export default async function BookPage({ searchParams }: { searchParams: { trattamento?: string } }) {
  const groups = groupByCategory(await getActiveTreatments()).map(([category, items]) => ({
    category,
    items: items.map((t) => ({
      slug: t.slug,
      name: t.name,
      durationMin: t.durationMin,
      priceCents: t.priceCents,
    })),
  }));

  return (
    <div className="container-x max-w-3xl py-14 sm:py-20">
      <p className="eyebrow">Prenotazione online</p>
      <h1 className="h-display mt-3 text-5xl sm:text-6xl">Prenota il tuo momento</h1>
      <p className="mt-5 text-lg text-ink/70">
        Scegli trattamento, giorno e orario: vedi solo gli orari liberi. Ti ricontattiamo per confermare.
      </p>
      <BookingForm groups={groups} initialSlug={searchParams.trattamento} />
    </div>
  );
}
