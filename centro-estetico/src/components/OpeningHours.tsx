import { dayNames, site } from "@/lib/site";

// Settimana mostrata da lunedì a domenica
const order = [1, 2, 3, 4, 5, 6, 0];

export default function OpeningHours({ compact = false }: { compact?: boolean }) {
  return (
    <dl className={compact ? "space-y-1 text-sm" : "divide-y divide-line"}>
      {order.map((d) => {
        const h = site.hours[d];
        return (
          <div key={d} className={`flex justify-between gap-6 ${compact ? "" : "py-2.5"}`}>
            <dt className={compact ? "text-ink/70" : "text-ink"}>{dayNames[d]}</dt>
            <dd className={h ? "tabular-nums" : "text-muted"}>{h ? `${h[0]} – ${h[1]}` : "Chiuso"}</dd>
          </div>
        );
      })}
    </dl>
  );
}
