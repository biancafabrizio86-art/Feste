import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import BookingActions from "@/components/admin/BookingActions";
import LogoutButton from "@/components/admin/LogoutButton";
import Logo from "@/components/Logo";
import { getAdminSession } from "@/lib/auth";
import { formatPrice, formatTime, TZ } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { BookingStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Prenotazioni", robots: { index: false } };

const FILTERS = {
  "da-confermare": { label: "Da confermare", status: ["PENDING"] },
  confermate: { label: "Confermate", status: ["CONFIRMED"] },
  annullate: { label: "Annullate", status: ["CANCELLED"] },
  tutte: { label: "Tutte", status: ["PENDING", "CONFIRMED", "CANCELLED"] },
} as const;
type FilterKey = keyof typeof FILTERS;

const STATUS_BADGE: Record<BookingStatus, { label: string; cls: string }> = {
  PENDING: { label: "Da confermare", cls: "bg-amber-100 text-amber-900" },
  CONFIRMED: { label: "Confermata", cls: "bg-emerald-100 text-emerald-900" },
  CANCELLED: { label: "Annullata", cls: "bg-stone-200 text-stone-700" },
};

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
const dayLabel = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });

export default async function AdminPage({ searchParams }: { searchParams: { stato?: string; passate?: string } }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const filter: FilterKey = searchParams.stato && searchParams.stato in FILTERS ? (searchParams.stato as FilterKey) : "da-confermare";
  const past = searchParams.passate === "1";
  const now = new Date();
  const in7 = new Date(now.getTime() + 7 * 24 * 3600_000);
  const todayKey = dayKey.format(now);

  const [bookings, pendingCount, next7Count] = await Promise.all([
    prisma.booking.findMany({
      where: {
        status: { in: [...FILTERS[filter].status] },
        ...(past ? { endsAt: { lt: now } } : { endsAt: { gte: now } }),
      },
      include: { treatment: true },
      orderBy: { startsAt: past ? "desc" : "asc" },
      take: 200,
    }),
    prisma.booking.count({ where: { status: "PENDING", endsAt: { gte: now } } }),
    prisma.booking.count({ where: { status: "CONFIRMED", startsAt: { gte: now, lt: in7 } } }),
  ]);

  const byDay = new Map<string, typeof bookings>();
  for (const b of bookings) {
    const k = dayKey.format(b.startsAt);
    byDay.set(k, [...(byDay.get(k) ?? []), b]);
  }

  const href = (stato: FilterKey, passate = past) => `/admin?stato=${stato}${passate ? "&passate=1" : ""}`;

  return (
    <div className="min-h-screen bg-sand/40">
      <header className="border-b border-line bg-white">
        <div className="container-x flex h-16 items-center justify-between">
          <Link href="/" aria-label="Vai al sito"><Logo /></Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-muted sm:inline">{session.user.email}</span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="container-x py-10">
        <h1 className="font-serif text-4xl">Prenotazioni</h1>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Stat label="Richieste da confermare" value={pendingCount} highlight={pendingCount > 0} />
          <Stat label="Confermate nei prossimi 7 giorni" value={next7Count} />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <nav className="-mx-4 overflow-x-auto px-4" aria-label="Filtra per stato">
            <ul className="flex gap-2 whitespace-nowrap">
              {(Object.keys(FILTERS) as FilterKey[]).map((k) => (
                <li key={k}>
                  <Link
                    href={href(k)}
                    aria-current={k === filter ? "page" : undefined}
                    className={`inline-block rounded-full px-4 py-2 text-sm ${
                      k === filter ? "bg-ink text-white" : "border border-line bg-white hover:border-ink/40"
                    }`}
                  >
                    {FILTERS[k].label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href={href(filter, !past)} className="text-sm text-iris hover:underline">
            {past ? "← Mostra le prossime" : "Mostra le passate"}
          </Link>
        </div>

        {bookings.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center text-muted">
            Nessuna prenotazione {past ? "passata" : "in programma"} in questa vista.
          </p>
        ) : (
          <div className="mt-8 space-y-10">
            {[...byDay.entries()].map(([k, list]) => (
              <section key={k}>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
                  {k === todayKey ? "Oggi · " : ""}
                  {dayLabel.format(list[0].startsAt)}
                </h2>
                <ul className="space-y-3">
                  {list.map((b) => (
                    <li key={b.id} className="rounded-2xl border border-line bg-white p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex gap-5">
                          <div className="w-14 shrink-0 text-center">
                            <p className="font-serif text-2xl tabular-nums leading-none">{formatTime(b.startsAt)}</p>
                            <p className="mt-1 text-xs text-muted tabular-nums">{formatTime(b.endsAt)}</p>
                          </div>
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold">{b.name}</span>
                              <span className={`rounded-full px-2.5 py-0.5 text-xs ${STATUS_BADGE[b.status].cls}`}>
                                {STATUS_BADGE[b.status].label}
                              </span>
                            </p>
                            <p className="mt-0.5 text-sm text-ink/80">
                              {b.treatment.name} · {formatPrice(b.treatment.priceCents)}
                            </p>
                            <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
                              <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="text-iris hover:underline">{b.phone}</a>
                              <a href={`mailto:${b.email}`} className="break-all text-iris hover:underline">{b.email}</a>
                            </p>
                            {b.notes && <p className="mt-2 rounded-lg bg-sand/60 px-3 py-2 text-sm">“{b.notes}”</p>}
                          </div>
                        </div>
                        <BookingActions id={b.id} status={b.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${highlight ? "border-amber-300 bg-amber-50" : "border-line bg-white"}`}>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-serif text-4xl tabular-nums">{value}</p>
    </div>
  );
}
