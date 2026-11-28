import type { Metadata } from "next";
import Link from "next/link";
import { formatDuration, formatPrice } from "@/lib/format";
import { CATEGORY_BLURB, categoryId, getActiveTreatments, groupByCategory } from "@/lib/treatments";

export const revalidate = 300;
export const metadata: Metadata = { title: "Trattamenti e prezzi" };

export default async function TreatmentsPage() {
  const groups = groupByCategory(await getActiveTreatments());

  return (
    <div className="container-x py-14 sm:py-20">
      <p className="eyebrow">Listino</p>
      <h1 className="h-display mt-3 text-5xl sm:text-6xl">Trattamenti e prezzi</h1>
      <p className="mt-5 max-w-2xl text-lg text-ink/70">
        Prezzi IVA inclusa. Per pacchetti e percorsi su più sedute chiedici una consulenza gratuita.
      </p>

      <nav className="-mx-4 mt-10 overflow-x-auto px-4" aria-label="Categorie">
        <ul className="flex gap-2 whitespace-nowrap">
          {groups.map(([cat]) => (
            <li key={cat}>
              <a href={`#${categoryId(cat)}`} className="inline-block rounded-full border border-line bg-white px-4 py-2 text-sm hover:border-iris hover:text-iris">
                {cat}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 space-y-16">
        {groups.map(([cat, items]) => (
          <section key={cat} id={categoryId(cat)} className="scroll-mt-28 pt-6">
            <div className="flex flex-col gap-1 border-b border-ink/15 pb-4 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-serif text-4xl">{cat}</h2>
              <p className="text-sm text-muted">{CATEGORY_BLURB[cat]}</p>
            </div>
            <ul className="divide-y divide-line">
              {items.map((t) => (
                <li key={t.id} className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:gap-8">
                  <div>
                    <h3 className="text-lg font-semibold">{t.name}</h3>
                    <p className="mt-1 max-w-2xl leading-relaxed text-ink/70">{t.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:justify-start">
                    <p className="text-right">
                      <span className="block font-serif text-2xl tabular-nums">{formatPrice(t.priceCents)}</span>
                      <span className="text-sm text-muted">{formatDuration(t.durationMin)}</span>
                    </p>
                    <Link href={`/prenota?trattamento=${t.slug}`} className="btn-ghost !px-4 !py-2">
                      Prenota
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
