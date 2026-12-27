import type { en } from './en.ts';

export const sv: typeof en = {
  nav: {
    how: 'Så fungerar det',
    features: 'Funktioner',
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
    month: 'December',
    taxFree: 'skattefritt',
    workKm: '412 km tjänsteresor',
    left: '344 € kvar till gränsen på 550 €',
    toClassify: 'Att sortera',
    swipeHint: 'höger jobb, vänster privat',
    trips: [
      { route: 'Kontor → Kund, Tartu', meta: '186 km · som jobb: +93 €', kind: 'pending' },
      { route: 'Hem → Lager, Rae', meta: '24 km · jobb', kind: 'work' },
      { route: 'Lager → Bank, Kesklinn', meta: '9 km · jobb', kind: 'work' },
      { route: 'Hem → Mataffär', meta: '6 km · privat', kind: 'personal' },
    ],
    pdf: 'PDF klar',
  },
  home: {
    meta: {
      title: 'Oma Auto - körjournal för Estland som för sig själv',
      description:
        'Oma Auto registrerar dina bilresor, du sveper jobb eller privat och får varje månad en färdig estnisk körjournal (sõidupäevik), så att ditt företag kan betala upp till 0,50 €/km skattefritt.',
      socialTitle: 'Oma Auto - få tillbaka 550 € i månaden',
      socialDescription: 'Bilresor registreras av sig själva. En färdig estnisk körjournal varje månad.',
    },
    hero: {
      badge: 'Sõidupäevik för Estland',
      titleStart: 'Få tillbaka ',
      titleAccent: '550 €',
      titleEnd: ' i månaden.',
      lead: 'Kör du din egen bil i tjänsten för ditt estniska företag? Företaget kan betala upp till 0,50 € per km skattefritt - om du för körjournal. Oma Auto för den åt dig.',
      notePlain: 'Inget konto. Resorna stannar i telefonen. ',
      noteAccent: 'Ingen reklam.',
    },
    stats: [
      { value: '0,50 €', label: 'per km skattefritt' },
      { value: '550 €', label: 'i månaden, max' },
      { value: '0', label: 'konton behövs' },
      { value: '3', label: 'språk i appen' },
    ],
    ticker: ['Resor registreras själva', 'Svep jobb eller privat', 'Mätarställning alltid rätt', 'PDF varje månad', 'Ärlig ändringshistorik', 'Sök i bolagsregistret'],
    how: {
      eyebrow: 'Så fungerar det',
      title: 'Kör. Svep. Skicka.',
      steps: [
        {
          number: '01',
          title: 'Kör bara',
          text: 'Med plats ”Alltid” märker Oma Auto resan själv, mäter den och hittar var du startade och stannade. Eller starta en tjänsteresa med ett tryck.',
        },
        {
          number: '02',
          title: 'Svep',
          text: 'Höger för jobb, vänster för privat. Eller svara direkt i notisen efter resan. Välj syfte: kund, lager, bank eller eget.',
        },
        {
          number: '03',
          title: 'Skicka journalen',
          text: 'I slutet av månaden är PDF:en klar: förare, bil, datum, syfte, mätarställning vid start och slut på varje resa, totala km och belopp att betala.',
        },
      ],
    },
    features: {
      eyebrow: 'Varför Oma Auto',
      title: 'Allt som skattemyndigheten frågar efter. Inget mer.',
      items: [
        {
          number: '01',
          title: 'Mätarställning alltid rätt',
          text: 'Varje resa, jobb eller privat, flyttar mätaren framåt. Rätta den mot instrumentbrädan när du vill - nya resor fortsätter därifrån.',
        },
        {
          number: '02',
          title: 'Ärlig ändringshistorik',
          text: 'Ändra vilken resa som helst i efterhand. Varje ändring sparas, så journalen håller vid en skatterevision.',
        },
        {
          number: '03',
          title: 'Privata resor förblir privata',
          text: 'De syns aldrig i rapporten. De håller bara mätarställningen för nästa tjänsteresa i ordning.',
        },
        {
          number: '04',
          title: 'Företaget på en sekund',
          text: 'Skriv namnet och välj ditt företag i det estniska bolagsregistret.',
        },
        {
          number: '05',
          title: 'På låsskärmen',
          text: 'Under en manuell resa syns sträckan direkt på låsskärmen. Lägg undan telefonen.',
        },
        {
          number: '06',
          title: 'Stannar i telefonen',
          text: 'Inget konto, inget moln. Rutter och resor lämnar aldrig telefonen.',
        },
      ],
    },
    law: {
      eyebrow: 'Regeln',
      title: 'Upp till 550 € i månaden, skattefritt.',
      text: 'I Estland kan ett företag betala upp till 0,50 € per km och högst 550 € i månaden för tjänsteresor med privat bil utan skatt. Villkoret är en körjournal med datum, syfte och mätarställning vid start och slut på varje resa. Utan den beskattas hela beloppet som lön.',
      note: 'Oma Auto hjälper dig att föra journalen, det är inte skatterådgivning. Rapporten följer den estniska sõidupäevik-formen.',
    },
    cta: {
      title: 'Börja din journal i dag.',
      text: 'Gratis. Appen finns på estniska, engelska och ryska.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto support',
      description: 'Svar på vanliga frågor och hur du kontaktar oss.',
    },
    eyebrow: 'Support',
    title: 'Hur kan vi hjälpa till?',
    lead: 'Skriv till oss - varje meddelande går direkt till utvecklaren.',
    faq: [
      {
        question: 'Resor registreras inte av sig själva',
        answer:
          'Automatiska resor kräver plats ”Alltid” (iPhone) eller ”Tillåt hela tiden” (Android). Kontrollera det i telefonens inställningar. Du kan alltid starta en resa manuellt från startskärmen.',
      },
      {
        question: 'Sträckan skiljer sig från mätaren',
        answer: 'GPS-sträckan är nära men inte exakt. Rätta mätarställningen mot instrumentbrädan i slutet av resan.',
      },
      {
        question: 'Kan jag ändra en resa i efterhand?',
        answer: 'Ja. Öppna resan och ändra den. Varje ändring sparas i ändringshistoriken inför en eventuell skatterevision.',
      },
      {
        question: 'Vad är gränsen 0,50 €/km?',
        answer:
          'I Estland kan ett företag betala upp till 0,50 € per km och upp till 550 € i månaden skattefritt för tjänsteresor med privat bil, om körjournal förs. Fråga din revisor hur det gäller dig.',
      },
      {
        question: 'Var finns mina data?',
        answer: 'Bara i din telefon. Raderar du appen raderas allt, så exportera dina månadsjournaler.',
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
