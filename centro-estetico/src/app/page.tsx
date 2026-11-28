import Link from "next/link";
import OpeningHours from "@/components/OpeningHours";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { CATEGORY_BLURB, categoryId, getActiveTreatments, groupByCategory } from "@/lib/treatments";

export const revalidate = 300;

const steps = [
  { n: "01", title: "Scegli il trattamento", text: "Consulta il listino con durata e prezzo di ogni servizio." },
  { n: "02", title: "Prenota l'orario", text: "Vedi solo gli orari davvero liberi e invia la richiesta in un minuto." },
  { n: "03", title: "Ricevi la conferma", text: "Ti contattiamo entro poche ore per confermare l'appuntamento." },
];

export default async function Home() {
  const groups = groupByCategory(await getActiveTreatments());

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-x grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow">{site.tagline} a Milano</p>
            <h1 className="h-display mt-5 text-5xl sm:text-6xl lg:text-7xl">
              Il tempo per te,
              <br />
              <em className="text-iris">fatto con cura.</em>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/70">
              Trattamenti viso e corpo, massaggi e cura di mani e piedi in un ambiente tranquillo, con
              operatrici qualificate e prodotti selezionati.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/prenota" className="btn-primary">Prenota online</Link>
              <Link href="/trattamenti" className="btn-ghost">Guarda il listino</Link>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      {/* Categorie */}
      <section className="container-x py-16" aria-labelledby="trattamenti-title">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">I trattamenti</p>
            <h2 id="trattamenti-title" className="h-display mt-3 text-4xl sm:text-5xl">Cosa possiamo fare per te</h2>
          </div>
          <Link href="/trattamenti" className="text-sm font-medium text-iris hover:underline">
            Listino completo →
          </Link>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map(([cat, items]) => {
            const from = Math.min(...items.map((t) => t.priceCents));
            return (
              <li key={cat}>
                <Link
                  href={`/trattamenti#${categoryId(cat)}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-white p-7 transition hover:-translate-y-0.5 hover:border-iris/40 hover:shadow-[0_12px_30px_-18px_rgba(94,75,139,.45)]"
                >
                  <h3 className="font-serif text-3xl">{cat}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/70">{CATEGORY_BLURB[cat]}</p>
                  <p className="mt-6 flex items-center justify-between text-sm">
                    <span className="text-muted">
                      {items.length} {items.length === 1 ? "trattamento" : "trattamenti"} · da{" "}
                      <span className="font-medium text-ink">{formatPrice(from)}</span>
                    </span>
                    <span className="text-iris transition group-hover:translate-x-1" aria-hidden="true">→</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Come funziona */}
      <section className="bg-sand/60 py-20">
        <div className="container-x">
          <p className="eyebrow">Prenotare è semplice</p>
          <h2 className="h-display mt-3 text-4xl sm:text-5xl">Tre passaggi, nessuna telefonata</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="border-t border-ink/15 pt-6">
                <span className="font-serif text-4xl text-iris">{s.n}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Il centro */}
      <section id="centro" className="container-x scroll-mt-24 py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">Il centro</p>
            <h2 className="h-display mt-3 text-4xl sm:text-5xl">Uno spazio raccolto, pensato per staccare</h2>
          </div>
          <div className="space-y-4 text-lg leading-relaxed text-ink/75">
            <p>
              {site.name} è un centro estetico con {site.cabins} cabine, così ogni appuntamento ha i suoi tempi
              e non ci sono attese in sala.
            </p>
            <p>
              Prima di ogni nuovo trattamento facciamo una breve consulenza per capire le esigenze della tua
              pelle e consigliarti il percorso giusto, senza proporti nulla di superfluo.
            </p>
          </div>
        </div>
      </section>

      {/* Contatti */}
      <section id="contatti" className="container-x scroll-mt-24 py-8">
        <div className="grid overflow-hidden rounded-3xl bg-ink text-ivory lg:grid-cols-2">
          <div className="p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-iris-light/70">Vieni a trovarci</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Orari e contatti</h2>
            <address className="mt-8 space-y-3 not-italic text-ivory/80">
              <p>{site.address}</p>
              <p><a className="hover:text-white" href={site.phoneHref}>{site.phone}</a></p>
              <p><a className="break-all hover:text-white" href={`mailto:${site.email}`}>{site.email}</a></p>
            </address>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/prenota" className="btn bg-ivory text-ink hover:bg-white">Prenota online</Link>
              <a href={site.whatsappHref} className="btn border border-ivory/30 hover:border-ivory/70" rel="noopener" target="_blank">
                Scrivici su WhatsApp
              </a>
            </div>
          </div>
          <div className="bg-white/5 p-8 sm:p-12 [&_dd]:text-ivory [&_dt]:text-ivory/70 [&_.divide-line>*]:border-ivory/10">
            <OpeningHours />
          </div>
        </div>
      </section>
    </>
  );
}

function HeroArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden="true">
      <div className="absolute inset-0 rounded-full bg-iris-light" />
      <div className="absolute inset-[12%] rounded-full bg-sand" />
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-iris">
        <g transform="translate(100 104)">
          {[0, 72, 144, 216, 288].map((r, i) => (
            <ellipse
              key={r}
              cx="0"
              cy="-34"
              rx="17"
              ry="36"
              transform={`rotate(${r})`}
              fill="currentColor"
              opacity={[0.95, 0.7, 0.45, 0.45, 0.7][i]}
            />
          ))}
          <circle r="10" fill="#FBF8F4" />
        </g>
      </svg>
      <div className="absolute -bottom-2 left-2 rounded-2xl border border-line bg-white px-5 py-4 shadow-sm sm:left-0">
        <p className="text-xs text-muted">Prenotazione online</p>
        <p className="font-serif text-2xl">24 ore su 24</p>
      </div>
    </div>
  );
}
