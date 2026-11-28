import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const STATUSES = ["PENDING", "CONFIRMED", "CANCELLED"] as const;
type Status = (typeof STATUSES)[number];

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const status = body?.status as Status;
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: "Stato non valido" }, { status: 400 });
  }
  const existing = await prisma.booking.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Prenotazione non trovata" }, { status: 404 });

  const booking = await prisma.booking.update({
    where: { id: params.id },
    data: { status },
    select: { id: true, status: true },
  });
  return NextResponse.json(booking);
}
