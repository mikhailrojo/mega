import type { en } from './en.ts';

export const et: typeof en = {
  nav: {
    how: 'Kuidas see töötab',
    features: 'Võimalused',
    support: 'Tugi',
    getApp: 'Lae alla',
  },
  footer: {
    home: 'Avaleht',
    support: 'Tugi',
    privacy: 'Privaatsus',
    terms: 'Tingimused',
    contact: 'Kontakt',
    languages: 'Keeled',
    tagline: 'Sõidupäevik, mis peab end ise.',
  },
  storeButtons: {
    appStore: 'Lae alla App Store’ist',
    googlePlay: 'Hangi Google Playst',
  },
  phone: {
    month: 'Detsember',
    taxFree: 'maksuvaba',
    workKm: '412 km tööasjus',
    left: '550 € piirini jäänud 344 €',
    toClassify: 'Liigitamata',
    swipeHint: 'paremale töö, vasakule era',
    trips: [
      { route: 'Kontor → Klient, Tartu', meta: '186 km · tööna: +93 €', kind: 'pending' },
      { route: 'Kodu → Ladu, Rae', meta: '24 km · töö', kind: 'work' },
      { route: 'Ladu → Pank, Kesklinn', meta: '9 km · töö', kind: 'work' },
      { route: 'Kodu → Supermarket', meta: '6 km · era', kind: 'personal' },
    ],
    pdf: 'PDF valmis',
  },
  home: {
    meta: {
      title: 'Oma Auto - sõidupäevik, mis peab end ise',
      description:
        'Oma Auto salvestab autosõidud, sina märgid pühkimisega töö- või erasõidu ja iga kuu saad valmis sõidupäeviku, et ettevõte saaks maksta kuni 0,50 €/km maksuvabalt.',
      socialTitle: 'Oma Auto - saa oma 550 € kuus tagasi',
      socialDescription: 'Sõidud salvestuvad ise. Iga kuu valmis sõidupäevik PDF-ina.',
    },
    hero: {
      badge: 'Sõidupäevik Eestile',
      titleStart: 'Saa oma ',
      titleAccent: '550 €',
      titleEnd: ' kuus tagasi.',
      lead: 'Sõidad ettevõtte asjus oma autoga? Ettevõte võib maksta kuni 0,50 € kilomeetri eest maksuvabalt - kui pead sõidupäevikut. Oma Auto peab selle sinu eest.',
      notePlain: 'Kontot pole vaja. Sõidud jäävad telefoni. ',
      noteAccent: 'Reklaami pole.',
    },
    stats: [
      { value: '0,50 €', label: 'km kohta maksuvabalt' },
      { value: '550 €', label: 'kuus kõige rohkem' },
      { value: '0', label: 'kontot vaja' },
      { value: '3', label: 'keelt' },
    ],
    ticker: ['Sõidud salvestuvad ise', 'Pühi: töö või era', 'Odomeeter alati õige', 'Kuu PDF', 'Aus muudatuste ajalugu', 'Äriregistri otsing'],
    how: {
      eyebrow: 'Kuidas see töötab',
      title: 'Sõida. Pühi. Saada.',
      steps: [
        {
          number: '01',
          title: 'Lihtsalt sõida',
          text: 'Asukohaga „Alati“ märkab Oma Auto sõitu ise, mõõdab selle ja leiab, kust alustasid ja kus peatusid. Või alusta tööd ühe puudutusega.',
        },
        {
          number: '02',
          title: 'Pühi',
          text: 'Paremale töö, vasakule era. Või vasta kohe pärast sõitu teavituses. Vali eesmärk: klient, ladu, pank või oma.',
        },
        {
          number: '03',
          title: 'Saada päevik',
          text: 'Kuu lõpus on PDF valmis: juht, auto, kuupäevad, eesmärk, odomeetri näit iga sõidu alguses ja lõpus, kokku kilomeetrid ja makstav summa.',
        },
      ],
    },
    features: {
      eyebrow: 'Miks Oma Auto',
      title: 'Kõik, mida EMTA küsib. Mitte rohkem.',
      items: [
        {
          number: '01',
          title: 'Odomeeter alati õige',
          text: 'Iga sõit, nii töö- kui erasõit, liigutab odomeetrit edasi. Paranda seda armatuurlaua järgi millal tahes - uued sõidud jätkavad sealt.',
        },
        {
          number: '02',
          title: 'Aus muudatuste ajalugu',
          text: 'Muuda mis tahes sõitu ka hiljem. Iga muudatus jääb alles, nii et päevik peab kontrollis vastu.',
        },
        {
          number: '03',
          title: 'Erasõidud jäävad sinu teada',
          text: 'Need ei jõua aruandesse. Need hoiavad ainult järgmise tööasja odomeetri korras.',
        },
        {
          number: '04',
          title: 'Ettevõte sekundiga',
          text: 'Kirjuta nimi ja vali oma ettevõte äriregistrist.',
        },
        {
          number: '05',
          title: 'Lukustuskuval',
          text: 'Käsitsi alustatud sõidu ajal on läbitud vahemaa lukustuskuval. Pane telefon ära.',
        },
        {
          number: '06',
          title: 'Jääb telefoni',
          text: 'Kontot ega pilve pole. Marsruudid ja sõidud ei lahku telefonist.',
        },
      ],
    },
    law: {
      eyebrow: 'Reegel',
      title: 'Kuni 550 € kuus maksuvabalt.',
      text: 'Eestis võib ettevõte maksta isikliku auto kasutamise eest tööasjus kuni 0,50 € kilomeetri kohta ja kuni 550 € kuus maksuvabalt. Tingimus on sõidupäevik, kus on iga sõidu kuupäev, eesmärk ning odomeetri näit alguses ja lõpus. Ilma selleta maksustatakse kogu summa nagu palk.',
      note: 'Oma Auto aitab päevikut pidada, see ei ole maksunõu.',
    },
    cta: {
      title: 'Alusta päevikut juba täna.',
      text: 'Tasuta. Eesti, inglise ja vene keeles.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto tugi',
      description: 'Vastused levinud küsimustele ja kuidas meiega ühendust võtta.',
    },
    eyebrow: 'Tugi',
    title: 'Kuidas saame aidata?',
    lead: 'Kirjuta meile - iga kiri jõuab otse arendajani.',
    faq: [
      {
        question: 'Sõidud ei salvestu ise',
        answer:
          'Automaatsed sõidud vajavad asukohta „Alati“ (iPhone) või „Luba kogu aeg“ (Android). Kontrolli seda telefoni seadetes. Sõitu saab alati alustada ka käsitsi avakuvalt.',
      },
      {
        question: 'Vahemaa erineb odomeetrist',
        answer: 'GPS-i vahemaa on lähedane, kuid mitte täpne. Paranda sõidu lõpus odomeetri näit armatuurlaua järgi.',
      },
      {
        question: 'Kas sõitu saab hiljem muuta?',
        answer: 'Jah. Ava sõit ja muuda seda. Iga muudatus jääb muudatuste ajalukku EMTA kontrolli jaoks.',
      },
      {
        question: 'Mis on 0,50 €/km piir?',
        answer:
          'Eestis võib ettevõte maksta isikliku auto tööasjus kasutamise eest kuni 0,50 € km kohta ja kuni 550 € kuus maksuvabalt, kui peetakse sõidupäevikut. Küsi raamatupidajalt, kuidas see sinu puhul kehtib.',
      },
      {
        question: 'Kus mu andmed on?',
        answer: 'Ainult sinu telefonis. Rakenduse kustutamine kustutab kõik, seega ekspordi oma kuu päevikud.',
      },
    ],
    contactTitle: 'Ikka hätta jäid?',
    contactText: 'Kirjuta meile ja vastame.',
  },
  notFound: {
    title: 'Vale pööre.',
    text: 'Sellist lehte pole.',
    back: 'Avalehele',
  },
};
