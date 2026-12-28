import type { en } from './en.ts';

export const et: typeof en = {
  nav: {
    how: 'Kuidas see töötab',
    pricing: 'Hind',
    support: 'Tugi',
    getApp: 'Laadi alla',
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
    appStore: 'Laadi alla App Store’ist',
    googlePlay: 'Hangi Google Playst',
  },
  phone: {
    monthInReport: 'Detsember, aruandes',
    sum: '206 €',
    summary: '412 km · 14 sõitu',
    limitBarPercent: 37,
    limit: '550 € piirini on jäänud 344 €',
    startTrip: 'Alusta sõitu',
    reportsTitle: 'Aruanded · detsember',
    notCounted: 'ei arvesta',
    trips: [
      { route: 'Kontor → Klient, Tartu', km: '186 km', counted: true },
      { route: 'Kodu → Ladu, Rae', km: '24 km', counted: true },
      { route: 'Ladu → Pank, Kesklinn', km: '9 km', counted: true },
      { route: 'Kodu → Pood', km: '6 km', counted: false },
    ],
    sendReport: 'Eksport',
    pdfName: 'soidupaevik-detsember.pdf',
  },
  home: {
    meta: {
      title: 'Oma Auto - sõidupäevik, mis peab end ise',
      description:
        'Oma Auto loeb tööasjus sõitude kilomeetrid ja marsruudi GPS-iga kokku ja hoiab kuu- ja aastaaruanded käepärast PDF-ina ja Excelis. Ettevõte saab maksta kuni 0,50 €/km ja 550 € kuus maksuvabalt.',
      socialTitle: 'Oma Auto - kuni 550 € kuus oma auto eest',
      socialDescription: 'Üks nupp sõidu alustamiseks. Kuu- ja aastaaruanne alati käepärast.',
    },
    hero: {
      eyebrow: 'Sõidupäevik isiklikule autole',
      titleStart: 'Kuni ',
      titleAccent: '550 €',
      titleEnd: ' kuus oma auto eest.',
      lead: 'Sõidad tööasjus oma autoga? Tööandja või sinu oma OÜ saab maksta kuni 0,50 € kilomeetri eest maksuvabalt - kui sõidupäevik on olemas. Oma Auto peab seda sinu eest.',
      note: 'Kontot pole. Sõidud jäävad sinu telefoni.',
    },
    stats: [
      { value: '0,50 €', label: 'kilomeetri eest maksuvabalt' },
      { value: '550 €', label: 'kuus kõige rohkem' },
      { value: '7', label: 'päeva tasuta proovimiseks' },
    ],
    how: {
      eyebrow: 'Kuidas see töötab',
      title: 'Alusta. Vaata üle. Saada.',
      steps: [
        {
          title: 'Alusta sõitu',
          text: 'Vajuta nuppu, kui autosse istud. Või lase sõitudel ise alata.',
        },
        {
          title: 'Vaata kuu üle',
          text: 'Aruannetes on kõik sõidud. Jäta üleliigsed välja või lisa unustatud sõit käsitsi.',
        },
        {
          title: 'Ekspordi aruanne',
          text: 'Kuu või terve aasta kohta, PDF-ina või Exceli tabelina.',
        },
      ],
    },
    features: {
      eyebrow: 'Võimalused',
      title: 'Üks nupp. Ülejäänu käib ise.',
      items: [
        {
          title: 'Üks nupp',
          text: 'Avalehel on selle kuu summa ja üks nupp: Alusta sõitu.',
        },
        {
          title: 'Kilomeetrid ja marsruut ise',
          text: 'GPS loeb vahemaa ja marsruudi kokku, kui rakendus on taustal - lihtsalt ära sulge seda täielikult. Asukohaga «Alati» salvestuvad sõidud lausa ise.',
        },
        {
          title: 'Sõit algab ja lõpeb ise',
          text: 'iPhone’is seadista automaatne algus üks kord rakenduses Shortcuts: CarPlay, auto Bluetoothi või sõidurežiimiga. Kui oled kohal, sõit lõpeb.',
        },
        {
          title: 'Sina otsustad, mis läheb arvesse',
          text: 'Lülita aruannetes sisse «Ära arvesta» ja sõit jääb aruandest välja.',
        },
        {
          title: 'Aruanne alati käepärast',
          text: 'Kuu ja aasta kohta, PDF-ina või Excelis (CSV). Unustasid sõidu? Lisa see käsitsi.',
        },
        {
          title: 'Jääb sinu telefoni',
          text: 'Kontot ega pilve pole. Sõidud ja marsruudid ei lahku telefonist.',
        },
      ],
    },
    law: {
      eyebrow: 'Reegel',
      title: 'Sõidupäevik teeb kilomeetritest maksuvaba raha.',
      rules: [{ label: 'Eesti', value: '0,50 €/km', detail: 'Kuni 550 € kuus. Reeglid kehtestab EMTA.' }],
      text: 'Päevikus peab olema iga sõidu kuupäev, eesmärk, marsruut ning odomeetri näit sõidu alguses ja lõpus. Ilma selleta maksustab EMTA kogu hüvitise palgana.',
      note: 'Oma Auto aitab päevikut pidada, see ei ole maksunõu.',
    },
    pricing: {
      eyebrow: 'Hind',
      title: '7 päeva tasuta. Siis vali pakett.',
      plans: [
        { name: 'Kuu', price: '3,99 €', detail: 'kuus' },
        { name: 'Aasta', price: '29 €', detail: '2,42 € kuus' },
        { name: 'Igaveseks', price: '39,99 €', detail: 'ühekordselt' },
      ],
      note: 'Üks 10 km tööasjus sõit katab kuu hinna. Tühista igal ajal App Store’i või Google Play tellimustes.',
    },
    cta: {
      title: 'Alusta päevikut juba täna.',
      text: '7 päeva tasuta. Eesti, soome, inglise ja vene keeles.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto tugi',
      description: 'Vastused levinud küsimustele ja kontakt.',
    },
    eyebrow: 'Tugi',
    title: 'Kuidas saame aidata?',
    lead: 'Kirjuta meile - iga kiri jõuab otse arendajani. Kirjutada saab ka rakendusest: Seaded → Kirjuta meile.',
    faq: [
      {
        question: 'Sõidud ei salvestu ise',
        answer:
          'Automaatne salvestamine vajab asukohta «Alati». Rakendus peab jääma taustale: kui pühid selle täielikult kinni, kilomeetreid ei loeta. Sõitu saab alati alustada avalehe nupuga «Alusta sõitu».',
      },
      {
        question: 'Vahemaa erineb odomeetrist',
        answer: 'GPS-i vahemaa on lähedane, aga mitte täpne. Paranda sõidu lõpus odomeetri näit armatuurlaua järgi.',
      },
      {
        question: 'Kuidas sõitu aruandest välja jätta?',
        answer: 'Ava Aruanded, puuduta sõitu ja lülita sisse «Ära arvesta». Selle kilomeetrid hoiavad odomeetri ikka korras.',
      },
      {
        question: 'Kuidas päevik raamatupidajale saata?',
        answer: 'Vali aruannetes kuu või aasta ja puuduta eksporti. Saad PDF-i või Exceli tabeli (CSV), mille saab saata e-postiga või jagada.',
      },
      {
        question: 'Kas sõit võib autosse istudes ise alata?',
        answer: 'Jah. iPhone’is ava seadetes sõidu automaatne algus ja järgi CarPlay, auto Bluetoothi või sõidurežiimi samme. Androidis saab kiirseadetesse lisada nupu «Alusta sõitu».',
      },
      {
        question: 'Mis on 0,50 €/km piir?',
        answer:
          'Eestis saab ettevõte maksta isikliku auto tööasjus kasutamise eest kuni 0,50 € kilomeetri eest ja kuni 550 € kuus maksuvabalt, kui sõidupäevik on peetud. Täpsed reeglid on EMTA lehel - küsi raamatupidajalt, kuidas need sind puudutavad.',
      },
      {
        question: 'Kui palju see maksab?',
        answer: '7 päeva tasuta, siis 3,99 € kuus, 29 € aastas või 39,99 € ühekordselt. Tühistada saab igal ajal App Store’i või Google Play tellimustes.',
      },
      {
        question: 'Kus mu andmed on?',
        answer: 'Ainult sinu telefonis, kontot pole. Rakenduse kustutamine kustutab kõik, nii et ekspordi aruanne regulaarselt.',
      },
    ],
    contactTitle: 'Ei leidnud vastust?',
    contactText: 'Kirjuta meile ja vastame.',
  },
  notFound: {
    title: 'Vale pööre.',
    text: 'Seda lehte ei ole.',
    back: 'Avalehele',
  },
};
