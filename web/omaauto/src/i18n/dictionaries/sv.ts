import type { en } from './en.ts';

export const sv: typeof en = {
  nav: {
    how: 'Så fungerar det',
    pricing: 'Pris',
    support: 'Support',
    getApp: 'Hämta appen',
  },
  footer: {
    home: 'Hem',
    support: 'Support',
    privacy: 'Integritet',
    terms: 'Villkor',
    contact: 'Kontakt',
    languages: 'Språk',
    tagline: 'Körjournalen som för sig själv.',
  },
  storeButtons: {
    appStore: 'Hämta i App Store',
    googlePlay: 'Ladda ned på Google Play',
  },
  phone: {
    monthInReport: 'December, i rapporten',
    sum: '226,60 €',
    summary: '412 km · 14 resor',
    limitBarPercent: 0,
    limit: 'ingen månadsgräns',
    startTrip: 'Starta en resa',
    reportsTitle: 'Rapporter · december',
    notCounted: 'räknas inte',
    trips: [
      { route: 'Kontor → Kund, Tammerfors', km: '178 km', counted: true },
      { route: 'Hem → Lager, Vanda', km: '24 km', counted: true },
      { route: 'Lager → Bank, Kampen', km: '9 km', counted: true },
      { route: 'Hem → Butik', km: '6 km', counted: false },
    ],
    sendReport: 'Exportera',
    pdfName: 'korjournal-december.pdf',
  },
  home: {
    meta: {
      title: 'Oma Auto - körjournalen som för sig själv',
      description:
        'Oma Auto räknar kilometer och rutt för dina tjänsteresor med GPS och håller månads- och årsrapporter till hands som PDF och Excel. Den skattefria kilometerersättningen är 0,58 €/km år 2027.',
      socialTitle: 'Oma Auto - 0,58 € för varje tjänstekilometer',
      socialDescription: 'En knapp för att starta en resa. Månads- och årsrapporten alltid till hands.',
    },
    hero: {
      eyebrow: 'Körjournal för egen bil',
      titleStart: '',
      titleAccent: '0,58 €',
      titleEnd: ' för varje tjänstekilometer.',
      lead: 'Kör du din egen bil i jobbet? Arbetsgivaren eller ditt eget företag kan betala skattefri kilometerersättning på 0,58 €/km år 2027 - när körjournalen är i ordning. Oma Auto för den åt dig.',
      note: 'Inget konto. Resorna stannar i din telefon.',
    },
    stats: [
      { value: '0,58 €', label: 'per km skattefritt år 2027' },
      { value: '1', label: 'knapp: starta en resa' },
      { value: '7', label: 'dagar gratis' },
    ],
    how: {
      eyebrow: 'Så fungerar det',
      title: 'Starta. Kontrollera. Skicka.',
      steps: [
        {
          title: 'Starta en resa',
          text: 'Tryck på knappen när du sätter dig i bilen. Eller låt resorna starta av sig själva.',
        },
        {
          title: 'Kontrollera månaden',
          text: 'I rapporterna syns alla resor. Lämna bort onödiga eller lägg till en glömd resa för hand.',
        },
        {
          title: 'Exportera rapporten',
          text: 'För en månad eller hela året, som PDF eller tabell för Excel.',
        },
      ],
    },
    features: {
      eyebrow: 'Funktioner',
      title: 'En knapp. Resten sköter sig själv.',
      items: [
        {
          title: 'En knapp',
          text: 'Startskärmen visar månadens summa och en knapp: Starta en resa.',
        },
        {
          title: 'Kilometer och rutt av sig själva',
          text: 'GPS räknar sträckan och rutten medan appen är i bakgrunden - stäng den bara inte helt. Med plats ”Alltid” registreras resorna till och med av sig själva.',
        },
        {
          title: 'Resan startar och slutar av sig själv',
          text: 'På iPhone ställer du in autostart en gång i Genvägar: med CarPlay, bilens Bluetooth eller körläget. Resan avslutas när du är framme.',
        },
        {
          title: 'Du bestämmer vad som räknas',
          text: 'Välj att inte räkna en resa så hålls den utanför rapporten.',
        },
        {
          title: 'Rapporten alltid till hands',
          text: 'För månad och år, som PDF eller Excel (CSV). Glömde du en resa? Lägg till den för hand.',
        },
        {
          title: 'Stannar i telefonen',
          text: 'Inget konto, inget moln. Resor och rutter lämnar aldrig telefonen.',
        },
      ],
    },
    law: {
      eyebrow: 'Regeln',
      title: 'En körjournal gör kilometer till skattefria pengar.',
      rules: [{ label: 'Kilometerersättning 2027', value: '0,58 €/km', detail: 'Skatteförvaltningens beslut. Ingen månadsgräns. År 2026 0,55 €/km.' }],
      text: 'I körjournalen antecknas datum, rutt, syfte, kilometer och mätarställning vid start och slut för varje resa. Utan den beskattar Skatteförvaltningen ersättningen som lön.',
      note: 'Oma Auto hjälper dig att föra journalen, det är inte skatterådgivning.',
    },
    pricing: {
      eyebrow: 'Pris',
      title: '7 dagar gratis. Välj sedan en plan.',
      plans: [
        { name: 'Månad', price: '3,99 €', detail: 'i månaden' },
        { name: 'År', price: '29 €', detail: '2,42 € i månaden' },
        { name: 'För alltid', price: '39,99 €', detail: 'engångsbelopp' },
      ],
      note: 'En tjänsteresa på 10 km täcker en månad. Avsluta när du vill i dina prenumerationer i App Store eller Google Play.',
    },
    cta: {
      title: 'Börja din körjournal i dag.',
      text: '7 dagar gratis. Appen finns på finska, engelska, estniska och ryska.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto support',
      description: 'Svar på vanliga frågor och hur du kontaktar oss.',
    },
    eyebrow: 'Support',
    title: 'Hur kan vi hjälpa till?',
    lead: 'Skriv till oss - varje meddelande går direkt till utvecklaren. Du kan också skriva från appens inställningar.',
    faq: [
      {
        question: 'Resor registreras inte av sig själva',
        answer:
          'Automatisk registrering kräver plats ”Alltid”. Appen måste också ligga kvar i bakgrunden: sveper du bort den helt räknas inga kilometer. Du kan alltid trycka på ”Starta en resa” på startskärmen.',
      },
      {
        question: 'Sträckan skiljer sig från mätaren',
        answer: 'GPS-sträckan är nära men inte exakt. Rätta mätarställningen mot instrumentbrädan i slutet av resan.',
      },
      {
        question: 'Hur håller jag en resa utanför rapporten?',
        answer: 'Öppna Rapporter, tryck på resan och välj att inte räkna den. Dess kilometer håller ändå mätarställningen i ordning.',
      },
      {
        question: 'Hur skickar jag körjournalen till bokföraren?',
        answer: 'Välj en månad eller ett år i rapporterna och tryck på exportikonen. Du får en PDF eller en tabell för Excel (CSV) som du kan mejla eller dela.',
      },
      {
        question: 'Kan en resa starta av sig själv när jag sätter mig i bilen?',
        answer: 'Ja. Öppna autostart i appens inställningar på iPhone och följ stegen för CarPlay, bilens Bluetooth eller körläget. På Android kan du lägga till en startknapp i snabbinställningarna.',
      },
      {
        question: 'Vad är kilometerersättning?',
        answer:
          'År 2027 är den skattefria kilometerersättningen 0,58 €/km (0,55 €/km år 2026), utan månadsgräns. Villkoret är en körjournal. De exakta reglerna finns hos Skatteförvaltningen - fråga din bokförare hur de gäller dig.',
      },
      {
        question: 'Vad kostar det?',
        answer: '7 dagar gratis, sedan 3,99 € i månaden, 29 € om året eller 39,99 € en gång. Avsluta när du vill i dina prenumerationer i App Store eller Google Play.',
      },
      {
        question: 'Var finns mina data?',
        answer: 'Bara i din telefon, det finns inget konto. Raderar du appen raderas allt, så exportera rapporten regelbundet.',
      },
    ],
    contactTitle: 'Hittade du inget svar?',
    contactText: 'Mejla oss så svarar vi.',
  },
  notFound: {
    title: 'Fel sväng.',
    text: 'Den här sidan finns inte.',
    back: 'Till startsidan',
  },
};
