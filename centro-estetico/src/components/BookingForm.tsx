"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatDuration, formatPrice, TZ } from "@/lib/format";
import { site } from "@/lib/site";
import { romeToUtc } from "@/lib/time";

type Item = { slug: string; name: string; durationMin: number; priceCents: number };
type Group = { category: string; items: Item[] };

/** Prossimi giorni di apertura, calcolati sul calendario di Roma. */
function upcomingOpenDays(count: number) {
  const todayRome = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
  const [y, m, d] = todayRome.split("-").map(Number);
  const days: { iso: string; weekday: string; day: string; month: string }[] = [];
  for (let i = 0; days.length < count && i < site.maxDaysAhead; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const hours = site.hours[dt.getUTCDay()];
    if (!hours) continue;
    const iso = dt.toISOString().slice(0, 10);
    // Salta i giorni in cui, col preavviso minimo, non resterebbe nessun orario prenotabile
    if (romeToUtc(iso, hours[1]).getTime() <= Date.now() + site.minNoticeHours * 3600_000) continue;
    days.push({
      iso,
      weekday: dt.toLocaleDateString("it-IT", { weekday: "short", timeZone: "UTC" }),
      day: String(dt.getUTCDate()),
      month: dt.toLocaleDateString("it-IT", { month: "short", timeZone: "UTC" }),
    });
  }
  return days;
}

export default function BookingForm({ groups, initialSlug }: { groups: Group[]; initialSlug?: string }) {
  const all = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const [slug, setSlug] = useState(all.some((t) => t.slug === initialSlug) ? initialSlug! : "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<null | { name: string; when: string; treatment: string }>(null);
  const [days, setDays] = useState<ReturnType<typeof upcomingOpenDays>>([]);

  // Calcolato solo nel browser per evitare differenze tra server e client
  useEffect(() => setDays(upcomingOpenDays(18)), []);

  const treatment = all.find((t) => t.slug === slug);

  useEffect(() => {
    setTime("");
    if (!slug || !date) {
      setSlots(null);
      return;
    }
    const ctrl = new AbortController();
    setLoadingSlots(true);
    fetch(`/api/availability?treatment=${encodeURIComponent(slug)}&date=${date}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => setSlots(Array.isArray(d.slots) ? d.slots : []))
      .catch((e) => e.name !== "AbortError" && setSlots([]))
      .finally(() => setLoadingSlots(false));
    return () => ctrl.abort();
  }, [slug, date]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    const fd = new FormData(e.currentTarget);
    const payload = {
      treatment: slug,
      date,
      time,
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      notes: String(fd.get("notes") ?? ""),
      website: String(fd.get("website") ?? ""),
      privacy: fd.get("privacy") === "on",
    };
    setSending(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Qualcosa è andato storto, riprova.");
        setFieldErrors(data.errors ?? {});
        if (res.status === 409) {
          // L'orario è stato preso nel frattempo: lo tolgo dalla lista e chiedo di sceglierne un altro
          setSlots((s) => s?.filter((x) => x !== time) ?? s);
          setTime("");
        }
        return;
      }
      const day = days.find((d) => d.iso === date);
      setDone({
        name: payload.name.split(" ")[0],
        when: `${day ? `${day.weekday} ${day.day} ${day.month}` : date} alle ${time}`,
        treatment: treatment?.name ?? "",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Connessione non riuscita. Controlla la rete e riprova.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="mt-10 rounded-3xl border border-iris/20 bg-iris-light p-8 sm:p-10" role="status">
        <p className="eyebrow">Richiesta inviata</p>
        <h2 className="mt-3 font-serif text-4xl">Grazie {done.name}!</h2>
        <p className="mt-4 text-lg leading-relaxed text-ink/80">
          Abbiamo ricevuto la tua richiesta per <strong>{done.treatment}</strong>, <strong>{done.when}</strong>.
          Ti contatteremo a breve per confermare l&apos;appuntamento.
        </p>
        <p className="mt-4 text-sm text-ink/70">
          Per modifiche chiamaci al <a href={site.phoneHref} className="underline">{site.phone}</a>.
        </p>
        <Link href="/" className="btn-primary mt-8">Torna alla home</Link>
      </div>
    );
  }

  const err = (k: string) =>
    fieldErrors[k] ? <p className="mt-1.5 text-sm text-red-700">{fieldErrors[k]}</p> : null;

  return (
    <form onSubmit={onSubmit} className="mt-12 space-y-12" noValidate>
      {/* 1. Trattamento */}
      <fieldset>
        <legend className="flex items-center gap-3 font-serif text-2xl">
          <Step n={1} /> Trattamento
        </legend>
        <label htmlFor="treatment" className="sr-only">Trattamento</label>
        <select
          id="treatment"
          className="field mt-5"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
        >
          <option value="">Scegli un trattamento…</option>
          {groups.map((g) => (
            <optgroup key={g.category} label={g.category}>
              {g.items.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name} · {formatPrice(t.priceCents)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {treatment && (
          <p className="mt-2 text-sm text-muted">
            Durata {formatDuration(treatment.durationMin)} · {formatPrice(treatment.priceCents)}
          </p>
        )}
        {err("treatment")}
      </fieldset>

      {/* 2. Giorno */}
      <fieldset disabled={!slug} className="disabled:opacity-50">
        <legend className="flex items-center gap-3 font-serif text-2xl">
          <Step n={2} /> Giorno
        </legend>
        <div className="-mx-4 mt-5 overflow-x-auto px-4 pb-2">
          <div className="flex gap-2" role="radiogroup" aria-label="Giorno">
            {days.map((d) => {
              const active = d.iso === date;
              return (
                <button
                  key={d.iso}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setDate(d.iso)}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border py-3 text-center transition ${
                    active ? "border-iris bg-iris text-white" : "border-line bg-white hover:border-iris/50"
                  }`}
                >
                  <span className="text-[11px] uppercase tracking-wide opacity-80">{d.weekday}</span>
                  <span className="font-serif text-2xl leading-tight">{d.day}</span>
                  <span className="text-[11px] opacity-80">{d.month}</span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-2 text-sm text-muted">Siamo chiusi la domenica e il lunedì.</p>
        {err("date")}
      </fieldset>

      {/* 3. Orario */}
      <fieldset disabled={!date} className="disabled:opacity-50">
        <legend className="flex items-center gap-3 font-serif text-2xl">
          <Step n={3} /> Orario
        </legend>
        <div className="mt-5" aria-live="polite">
          {!date && <p className="text-sm text-muted">Scegli prima un giorno.</p>}
          {date && loadingSlots && <p className="text-sm text-muted">Cerco gli orari liberi…</p>}
          {date && !loadingSlots && slots?.length === 0 && (
            <p className="rounded-xl bg-sand px-4 py-3 text-sm">
              Nessun orario libero in questo giorno per il trattamento scelto. Prova un altro giorno.
            </p>
          )}
          {date && !loadingSlots && !!slots?.length && (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="radiogroup" aria-label="Orario">
              {slots.map((s) => {
                const active = s === time;
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTime(s)}
                    className={`rounded-xl border py-2.5 text-sm tabular-nums transition ${
                      active ? "border-iris bg-iris text-white" : "border-line bg-white hover:border-iris/50"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {err("time")}
      </fieldset>

      {/* 4. Dati */}
      <fieldset disabled={!time} className="disabled:opacity-50">
        <legend className="flex items-center gap-3 font-serif text-2xl">
          <Step n={4} /> I tuoi dati
        </legend>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="name">Nome e cognome</label>
            <input id="name" name="name" className="field" autoComplete="name" required maxLength={80} />
            {err("name")}
          </div>
          <div>
            <label className="label" htmlFor="phone">Telefono</label>
            <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" required inputMode="tel" />
            {err("phone")}
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="field" autoComplete="email" required />
            {err("email")}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="notes">
              Note <span className="font-normal text-muted">(facoltative)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              maxLength={500}
              className="field"
              placeholder="Allergie, pelle sensibile, richieste particolari…"
            />
            {err("notes")}
          </div>
          {/* Campo nascosto anti-spam */}
          <div className="hidden" aria-hidden="true">
            <label>
              Sito web <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="flex items-start gap-3 text-sm leading-relaxed text-ink/80">
              <input name="privacy" type="checkbox" className="mt-1 h-4 w-4 accent-iris" required />
              <span>
                Ho letto l&apos;
                <Link href="/privacy" target="_blank" className="text-iris underline">informativa privacy</Link> e
                acconsento al trattamento dei miei dati per gestire la prenotazione.
              </span>
            </label>
            {err("privacy")}
          </div>
        </div>
      </fieldset>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>
      )}

      <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {treatment && date && time
            ? `${treatment.name} · ${days.find((d) => d.iso === date)?.weekday ?? ""} ${days.find((d) => d.iso === date)?.day ?? ""} alle ${time}`
            : "Completa i passaggi per inviare la richiesta."}
        </p>
        <button type="submit" className="btn-primary" disabled={!slug || !date || !time || sending}>
          {sending ? "Invio in corso…" : "Invia richiesta"}
        </button>
      </div>
    </form>
  );
}

function Step({ n }: { n: number }) {
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-iris-light font-sans text-sm font-semibold text-iris">
      {n}
    </span>
  );
}
