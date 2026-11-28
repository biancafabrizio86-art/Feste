import { prisma } from "./prisma";

export const CATEGORY_ORDER = ["Viso", "Corpo", "Massaggi", "Mani e piedi", "Epilazione"];

export const CATEGORY_BLURB: Record<string, string> = {
  Viso: "Pulizia, idratazione e trattamenti mirati per ogni tipo di pelle.",
  Corpo: "Scrub, drenaggio e rituali per sentirsi leggere.",
  Massaggi: "Rilassanti, decontratturanti e linfodrenanti.",
  "Mani e piedi": "Manicure, semipermanente e pedicure estetica.",
  Epilazione: "Cera a bassa temperatura, anche per pelli sensibili.",
};

export const categoryId = (c: string) =>
  c.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");

export async function getActiveTreatments() {
  return prisma.treatment.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export type TreatmentRow = Awaited<ReturnType<typeof getActiveTreatments>>[number];

export function groupByCategory(list: TreatmentRow[]) {
  const groups = new Map<string, TreatmentRow[]>();
  for (const t of list) groups.set(t.category, [...(groups.get(t.category) ?? []), t]);
  const rank = (c: string) => (CATEGORY_ORDER.indexOf(c) + 1 || 99);
  return [...groups.entries()].sort((a, b) => rank(a[0]) - rank(b[0]));
}
