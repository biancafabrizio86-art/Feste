import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Informativa privacy" };

export default function PrivacyPage() {
  return (
    <article className="container-x max-w-3xl py-14 sm:py-20">
      <p className="eyebrow">Informativa ai sensi degli artt. 13-14 del Regolamento UE 2016/679</p>
      <h1 className="h-display mt-3 text-5xl">Privacy</h1>
      <div className="mt-8 space-y-5 leading-relaxed text-ink/80">
        <p>
          <strong>Titolare del trattamento:</strong> {site.name} {site.tagline}, {site.address}. Contatto:{" "}
          <a className="text-iris underline" href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
        <p>
          <strong>Dati raccolti e finalità.</strong> Con il modulo di prenotazione raccogliamo nome, telefono,
          email ed eventuali note, al solo scopo di gestire la richiesta di appuntamento e contattarti per la
          conferma. Base giuridica: esecuzione di misure precontrattuali richieste dall&apos;interessato (art. 6.1.b GDPR).
        </p>
        <p>
          <strong>Conservazione.</strong> I dati delle prenotazioni sono conservati per il tempo necessario a gestire
          l&apos;appuntamento e gli adempimenti conseguenti, e comunque non oltre 24 mesi.
        </p>
        <p>
          <strong>Destinatari.</strong> I dati non sono diffusi né ceduti a terzi per finalità commerciali. Possono essere
          trattati da fornitori tecnici (hosting e database) nominati responsabili del trattamento.
        </p>
        <p>
          <strong>Diritti.</strong> Puoi chiedere in qualsiasi momento accesso, rettifica, cancellazione, limitazione o
          portabilità dei tuoi dati scrivendo all&apos;indirizzo sopra indicato, e proporre reclamo al Garante per la
          protezione dei dati personali.
        </p>
      </div>
    </article>
  );
}
