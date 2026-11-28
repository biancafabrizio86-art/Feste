import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { availableSlots, DATE_RE, romeToUtc, TIME_RE } from "@/lib/slots";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s.-]{6,20}$/;

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }

  const str = (k: string) => (typeof body[k] === "string" ? (body[k] as string).trim() : "");

  // Campo trappola: i bot lo compilano, le persone non lo vedono
  if (str("website")) return NextResponse.json({ ok: true }, { status: 201 });

  const treatmentSlug = str("treatment");
  const date = str("date");
  const time = str("time");
  const name = str("name");
  const phone = str("phone");
  const email = str("email").toLowerCase();
  const notes = str("notes");

  const errors: Record<string, string> = {};
  if (!treatmentSlug) errors.treatment = "Scegli un trattamento";
  if (!DATE_RE.test(date)) errors.date = "Scegli una data";
  if (!TIME_RE.test(time)) errors.time = "Scegli un orario";
  if (name.length < 2 || name.length > 80) errors.name = "Inserisci nome e cognome";
  if (!PHONE_RE.test(phone)) errors.phone = "Numero di telefono non valido";
  if (!EMAIL_RE.test(email) || email.length > 120) errors.email = "Email non valida";
  if (notes.length > 500) errors.notes = "Massimo 500 caratteri";
  if (body.privacy !== true) errors.privacy = "Serve il consenso al trattamento dei dati";
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Controlla i campi evidenziati", errors }, { status: 400 });
  }

  const treatment = await prisma.treatment.findUnique({ where: { slug: treatmentSlug } });
  if (!treatment || !treatment.active) {
    return NextResponse.json({ error: "Trattamento non disponibile" }, { status: 404 });
  }

  // Ricontrolla la disponibilità lato server: l'orario potrebbe essere stato preso nel frattempo
  const free = await availableSlots(date, treatment.durationMin);
  if (!free.includes(time)) {
    return NextResponse.json(
      { error: "Questo orario non è più disponibile, scegline un altro", errors: { time: "Non disponibile" } },
      { status: 409 },
    );
  }

  const startsAt = romeToUtc(date, time);
  const endsAt = new Date(startsAt.getTime() + treatment.durationMin * 60_000);

  const booking = await prisma.booking.create({
    data: { treatmentId: treatment.id, startsAt, endsAt, name, phone, email, notes: notes || null },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, id: booking.id }, { status: 201 });
}
