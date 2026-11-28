import { prisma } from "./prisma";
import { site } from "./site";
import { romeToUtc } from "./time";

export { romeToUtc };

/** Giorno della settimana (0-6) di una data "YYYY-MM-DD". */
export function weekday(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(min: number) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^\d{2}:\d{2}$/;

/**
 * Restituisce gli orari di inizio liberi per un trattamento in una data.
 * Un orario è libero se il trattamento finisce entro la chiusura e,
 * in ogni momento, gli appuntamenti sovrapposti sono meno delle cabine disponibili.
 */
export async function availableSlots(date: string, durationMin: number): Promise<string[]> {
  if (!DATE_RE.test(date)) return [];
  const hours = site.hours[weekday(date)];
  if (!hours) return [];

  const open = toMin(hours[0]);
  const close = toMin(hours[1]);
  const dayStart = romeToUtc(date, "00:00");
  const dayEnd = new Date(dayStart.getTime() + 24 * 3600_000);

  const now = Date.now();
  const earliest = now + site.minNoticeHours * 3600_000;
  const latest = now + site.maxDaysAhead * 24 * 3600_000;

  const bookings = await prisma.booking.findMany({
    where: {
      status: { not: "CANCELLED" },
      startsAt: { lt: dayEnd },
      endsAt: { gt: dayStart },
    },
    select: { startsAt: true, endsAt: true },
  });

  const slots: string[] = [];
  for (let m = open; m + durationMin <= close; m += site.slotStepMin) {
    const start = romeToUtc(date, toHHMM(m));
    const end = new Date(start.getTime() + durationMin * 60_000);
    if (start.getTime() < earliest || start.getTime() > latest) continue;
    if (isFree(start, end, bookings)) slots.push(toHHMM(m));
  }
  return slots;
}

/** Verifica capacità: il massimo di appuntamenti contemporanei nell'intervallo deve restare sotto le cabine. */
export function isFree(start: Date, end: Date, bookings: { startsAt: Date; endsAt: Date }[]) {
  const overlapping = bookings.filter((b) => b.startsAt < end && b.endsAt > start);
  if (overlapping.length < site.cabins) return true;
  // Controlla il picco di contemporaneità in ogni istante in cui inizia un appuntamento
  const points = [start, ...overlapping.map((b) => b.startsAt).filter((t) => t > start && t < end)];
  return points.every(
    (p) => overlapping.filter((b) => b.startsAt <= p && b.endsAt > p).length < site.cabins,
  );
}
