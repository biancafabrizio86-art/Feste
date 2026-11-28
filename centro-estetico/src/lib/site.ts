/** Dati del centro: modificare qui nome, contatti e orari. */
export const site = {
  name: "Iris",
  tagline: "Centro Estetico",
  description:
    "Trattamenti viso e corpo, massaggi, epilazione e cura di mani e piedi. Prenota online in pochi secondi.",
  address: "Via degli Ulivi 14, 20121 Milano",
  phone: "+39 02 1234 5678",
  phoneHref: "tel:+390212345678",
  email: "info@iris-estetica.it",
  whatsappHref: "https://wa.me/390212345678",
  /** Cabine (operatrici) disponibili in contemporanea */
  cabins: 2,
  /** Passo degli orari proposti, in minuti */
  slotStepMin: 30,
  /** Giorni di preavviso minimo per prenotare online */
  minNoticeHours: 12,
  /** Giorni prenotabili in avanti */
  maxDaysAhead: 60,
  /** Orari di apertura per giorno della settimana (0 = domenica). null = chiuso */
  hours: {
    0: null,
    1: null,
    2: ["09:00", "19:00"],
    3: ["09:00", "19:00"],
    4: ["10:00", "20:00"],
    5: ["09:00", "19:00"],
    6: ["09:00", "17:00"],
  } as Record<number, [string, string] | null>,
};

export const dayNames = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
];
