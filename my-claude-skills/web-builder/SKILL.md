---
name: web-builder
description: Costruisce e fa evolvere web app full-stack con Next.js 14 (App Router), TypeScript, Tailwind, Prisma su Postgres (Neon), NextAuth e PWA, con deploy su Vercel. Usa questa skill quando l'utente chiede di creare un sito o una web app, aggiungere una pagina, una API, un modello dati, il login, un pannello/dashboard, renderla installabile come app, o pubblicarla online, anche se non nomina esplicitamente Next.js o la parola "skill".
---

# Web Builder

Skill per costruire web app con lo stack standard dell'utente. L'obiettivo è arrivare
a qualcosa che **funziona davvero in produzione**, non a un prototipo da rifinire.

## Stack di riferimento

| Livello      | Scelta                                                        |
|--------------|---------------------------------------------------------------|
| Framework    | Next.js 14, App Router (`src/app`), TypeScript strict         |
| Stile        | Tailwind CSS 3, nessuna libreria UI salvo richiesta esplicita |
| Database     | PostgreSQL su Neon, Prisma 7 con `@prisma/adapter-neon`       |
| Client Prisma| generato in `src/generated/prisma`, istanza unica in `src/lib/prisma.ts` |
| Auth         | NextAuth v4, Credentials provider, password con `bcryptjs`, config in `src/lib/auth.ts` |
| PWA          | `@ducanh2912/next-pwa`, `public/manifest.json`, icone in `public/icons` |
| Deploy       | Vercel (`vercel.json`), variabili d'ambiente gestite su Vercel |

Se il progetto esistente usa scelte diverse, segui il progetto, non questa tabella.

## Procedura

1. **Capire prima di scrivere.** Leggi `package.json`, `prisma/schema.prisma`,
   `src/lib/*` e l'albero di `src/app` per capire cosa esiste già. Non duplicare
   componenti, helper o route già presenti.
2. **Partire dai dati.** Se la richiesta tocca dati nuovi, modifica prima
   `schema.prisma`, poi crea la migrazione (`npx prisma migrate dev --name <nome>`)
   e rigenera il client (`npx prisma generate`). Aggiorna `prisma/seed.ts` se serve
   per avere dati di prova.
3. **API in `src/app/api/<risorsa>/route.ts`.** Valida l'input, controlla la sessione
   con `getServerSession(authOptions)` e il ruolo dell'utente dove l'azione non è
   pubblica, restituisci `NextResponse.json` con status HTTP corretti (400, 401, 403, 404).
4. **Pagine.** Server Component di default; `"use client"` solo dove servono stato,
   eventi o hook. Le pagine protette verificano la sessione lato server e fanno
   `redirect` se manca.
5. **UI.** Mobile-first con Tailwind, componenti riutilizzabili in `src/components`,
   testi dell'interfaccia in italiano, stati di caricamento, vuoto ed errore sempre gestiti.
6. **Verifica.** Prima di chiudere esegui `npm run lint` e `npm run build`. Se una delle
   due fallisce, correggi; non dichiarare il lavoro finito con la build rotta.
7. **Deploy.** Ricorda all'utente quali variabili d'ambiente vanno impostate su Vercel
   (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, più eventuali nuove) e se serve
   lanciare le migrazioni sul database di produzione.

## Regole

- Mai committare `.env` o segreti; se una chiave nuova è necessaria, aggiungila
  solo come nome in un `.env.example`.
- Mai salvare password in chiaro: sempre hash con `bcryptjs`.
- Non modificare a mano i file in `src/generated/prisma`: si rigenerano.
- Importi e prezzi formattati in euro con `Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" })`.
- Modifiche piccole e mirate: niente refactor non richiesti.

## Output atteso

Alla fine, una sintesi breve in italiano: cosa è stato aggiunto o modificato (file
principali), come provarlo in locale (`npm run dev`), e cosa resta da fare lato
deploy o configurazione.
