import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { availableSlots, DATE_RE } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("treatment");
  const date = req.nextUrl.searchParams.get("date");
  if (!slug || !date || !DATE_RE.test(date)) {
    return NextResponse.json({ error: "Parametri mancanti o non validi" }, { status: 400 });
  }
  const treatment = await prisma.treatment.findUnique({ where: { slug } });
  if (!treatment || !treatment.active) {
    return NextResponse.json({ error: "Trattamento non trovato" }, { status: 404 });
  }
  const slots = await availableSlots(date, treatment.durationMin);
  return NextResponse.json({ slots });
}
