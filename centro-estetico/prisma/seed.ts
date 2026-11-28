import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

const treatments = [
  // Viso
  { slug: "pulizia-viso", name: "Pulizia viso profonda", category: "Viso", durationMin: 60, priceCents: 5500,
    description: "Detersione, esfoliazione, estrazione delicata e maschera purificante. Per una pelle luminosa e uniforme." },
  { slug: "trattamento-idratante", name: "Trattamento idratante", category: "Viso", durationMin: 50, priceCents: 6000,
    description: "Siero all'acido ialuronico e maschera in tessuto per pelli secche o disidratate dal freddo." },
  { slug: "trattamento-antieta", name: "Trattamento antietà", category: "Viso", durationMin: 75, priceCents: 8500,
    description: "Peeling enzimatico, massaggio liftante e sieri ristrutturanti per attenuare le linee d'espressione." },
  // Corpo
  { slug: "scrub-corpo", name: "Scrub corpo al sale marino", category: "Corpo", durationMin: 45, priceCents: 4500,
    description: "Esfoliazione completa con sali e oli vegetali, seguita da crema nutriente." },
  { slug: "pressoterapia", name: "Pressoterapia", category: "Corpo", durationMin: 40, priceCents: 3500,
    description: "Drenaggio meccanico per gambe leggere e contrasto della ritenzione idrica." },
  // Massaggi
  { slug: "massaggio-rilassante", name: "Massaggio rilassante", category: "Massaggi", durationMin: 50, priceCents: 5500,
    description: "Manualità lente e avvolgenti con oli caldi per sciogliere tensioni e stress." },
  { slug: "massaggio-decontratturante", name: "Massaggio decontratturante", category: "Massaggi", durationMin: 50, priceCents: 6000,
    description: "Lavoro mirato su collo, spalle e schiena per chi passa molte ore alla scrivania." },
  { slug: "linfodrenante", name: "Massaggio linfodrenante", category: "Massaggi", durationMin: 60, priceCents: 6500,
    description: "Tecnica manuale dolce che favorisce la circolazione linfatica." },
  // Mani e piedi
  { slug: "manicure", name: "Manicure con semipermanente", category: "Mani e piedi", durationMin: 60, priceCents: 3500,
    description: "Cura delle cuticole, limatura e applicazione di smalto semipermanente a lunga durata." },
  { slug: "pedicure-curativa", name: "Pedicure estetica", category: "Mani e piedi", durationMin: 60, priceCents: 4000,
    description: "Pediluvio, rimozione delle callosità, cura delle unghie e massaggio finale." },
  // Epilazione
  { slug: "ceretta-gambe", name: "Ceretta gambe complete", category: "Epilazione", durationMin: 40, priceCents: 3000,
    description: "Epilazione con cera a bassa temperatura, adatta anche alle pelli sensibili." },
  { slug: "ceretta-inguine", name: "Ceretta inguine", category: "Epilazione", durationMin: 20, priceCents: 1500,
    description: "Epilazione rapida e accurata con cera elastica." },
];

async function main() {
  for (const [i, t] of treatments.entries()) {
    await prisma.treatment.upsert({
      where: { slug: t.slug },
      update: { ...t, sortOrder: i },
      create: { ...t, sortOrder: i },
    });
  }

  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const hash = await bcrypt.hash(password, 12);
    await prisma.user.upsert({
      where: { email },
      update: { password: hash },
      create: { email, password: hash, name: "Amministratore", role: "admin" },
    });
    console.log(`Account amministratore pronto: ${email}`);
  } else {
    console.warn("ADMIN_EMAIL/ADMIN_PASSWORD non impostate: nessun amministratore creato.");
  }
  console.log(`${treatments.length} trattamenti caricati.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
