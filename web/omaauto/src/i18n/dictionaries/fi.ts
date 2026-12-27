import type { en } from './en.ts';

export const fi: typeof en = {
  nav: {
    how: 'Näin se toimii',
    pricing: 'Hinta',
    support: 'Tuki',
    getApp: 'Lataa',
  },
  footer: {
    home: 'Etusivu',
    support: 'Tuki',
    privacy: 'Tietosuoja',
    terms: 'Käyttöehdot',
    contact: 'Yhteystiedot',
    languages: 'Kielet',
    tagline: 'Ajopäiväkirja, joka pitää itsensä.',
  },
  storeButtons: {
    appStore: 'Lataa App Storesta',
    googlePlay: 'Hanki Google Playsta',
  },
  phone: {
    monthInReport: 'Joulukuu, raportissa',
    sum: '226,60 €',
    summary: '412 km · 14 ajoa',
    limitBarPercent: 0,
    limit: 'ei kuukausirajaa',
    startTrip: 'Aloita ajo',
    reportsTitle: 'Raportit · joulukuu',
    notCounted: 'ei lasketa',
    trips: [
      { route: 'Toimisto → Asiakas, Tampere', km: '178 km', counted: true },
      { route: 'Koti → Varasto, Vantaa', km: '24 km', counted: true },
      { route: 'Varasto → Pankki, Kamppi', km: '9 km', counted: true },
      { route: 'Koti → Kauppa', km: '6 km', counted: false },
    ],
    sendReport: 'Lähetä raportti',
    pdfName: 'ajopaivakirja-joulukuu.pdf',
  },
  home: {
    meta: {
      title: 'Oma Auto - ajopäiväkirja, joka pitää itsensä',
      description:
        'Oma Auto laskee työajojen kilometrit ja reitin GPS:llä ja tekee kuukaudesta valmiin PDF:n kirjanpitäjälle. Verovapaa kilometrikorvaus on 0,55 €/km vuonna 2026.',
      socialTitle: 'Oma Auto - 0,55 € jokaisesta työkilometristä',
      socialDescription: 'Yksi painike ajon aloittamiseen. Valmis ajopäiväkirja kirjanpitäjälle yhdellä napautuksella.',
    },
    hero: {
      eyebrow: 'Ajopäiväkirja omalle autolle',
      titleStart: '',
      titleAccent: '0,55 €',
      titleEnd: ' jokaisesta työkilometristä.',
      lead: 'Ajatko omalla autollasi työasioissa? Työnantaja tai oma yrityksesi voi maksaa verovapaata kilometrikorvausta 0,55 €/km - kun ajopäiväkirja on kunnossa. Oma Auto pitää sen puolestasi.',
      note: 'Ei tiliä. Ajot pysyvät puhelimessasi.',
    },
    stats: [
      { value: '0,55 €', label: 'kilometriltä verovapaasti vuonna 2026' },
      { value: '1', label: 'painike: aloita ajo' },
      { value: '7', label: 'päivää ilmaiseksi' },
    ],
    how: {
      eyebrow: 'Näin se toimii',
      title: 'Aloita. Tarkista. Lähetä.',
      steps: [
        {
          title: 'Aloita ajo',
          text: 'Napauta painiketta, kun istut autoon. Tai anna ajojen alkaa itsestään.',
        },
        {
          title: 'Tarkista kuukausi',
          text: 'Raporteissa poistat rastin ajoista, joita ei lasketa.',
        },
        {
          title: 'Lähetä raportti',
          text: 'Yksi napautus, ja valmis PDF lähtee kirjanpitäjälle.',
        },
      ],
    },
    features: {
      eyebrow: 'Ominaisuudet',
      title: 'Yksi painike. Loput hoituu itsestään.',
      items: [
        {
          title: 'Yksi painike',
          text: 'Päänäytöllä on kuluvan kuukauden summa ja yksi painike ajon aloittamiseen.',
        },
        {
          title: 'Kilometrit ja reitti itsestään',
          text: 'GPS laskee matkan ja reitin, kun sovellus on taustalla - älä vain sulje sitä kokonaan. Kun sijainti on sallittu ”Aina”, ajot tallentuvat jopa itsestään.',
        },
        {
          title: 'Muistutus autossa',
          text: 'Kun puhelin yhdistyy CarPlayhin, Oma Auto kysyy, aloitetaanko ajo.',
        },
        {
          title: 'Sinä päätät, mikä lasketaan',
          text: 'Merkitse ajo raporteissa ”ei lasketa”, niin se jää pois raportista.',
        },
        {
          title: 'Raportti yhdellä napautuksella',
          text: 'Raportin lähetys tekee kirjanpitäjälle valmiin PDF:n.',
        },
        {
          title: 'Pysyy puhelimessa',
          text: 'Ei tiliä, ei pilveä. Ajot ja reitit eivät lähde puhelimesta.',
        },
      ],
    },
    law: {
      eyebrow: 'Sääntö',
      title: 'Ajopäiväkirja tekee kilometreistä verovapaata rahaa.',
      rules: [{ label: 'Kilometrikorvaus 2026', value: '0,55 €/km', detail: 'Verohallinnon päätös. Ei kuukausirajaa.' }],
      text: 'Ajopäiväkirjaan merkitään jokaisen ajon päivämäärä, reitti, tarkoitus, kilometrit sekä matkamittarin lukema alussa ja lopussa. Ilman sitä Verohallinto verottaa korvauksen palkkana.',
      note: 'Oma Auto auttaa pitämään ajopäiväkirjaa, se ei ole veroneuvontaa.',
    },
    pricing: {
      eyebrow: 'Hinta',
      title: '7 päivää ilmaiseksi. Sitten valitse.',
      plans: [
        { name: 'Kuukausi', price: '3,99 €', detail: 'kuukaudessa' },
        { name: 'Vuosi', price: '29 €', detail: '2,42 € kuukaudessa' },
        { name: 'Pysyvä', price: '39,99 €', detail: 'kertamaksu' },
      ],
      note: 'Yksi 10 km:n työajo kattaa kuukauden hinnan. Peru milloin tahansa App Storen tai Google Playn tilauksista.',
    },
    cta: {
      title: 'Aloita ajopäiväkirja tänään.',
      text: '7 päivää ilmaiseksi. Sovellus on englanniksi, viroksi ja venäjäksi.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto -tuki',
      description: 'Vastauksia yleisiin kysymyksiin ja yhteystiedot.',
    },
    eyebrow: 'Tuki',
    title: 'Miten voimme auttaa?',
    lead: 'Kirjoita meille - jokainen viesti menee suoraan kehittäjälle. Voit kirjoittaa myös sovelluksen asetuksista.',
    faq: [
      {
        question: 'Ajot eivät tallennu itsestään',
        answer:
          'Automaattinen tallennus vaatii sijainnin ”Aina”. Sovelluksen pitää pysyä taustalla: jos pyyhkäiset sen kokonaan kiinni, kilometrejä ei lasketa. Ajon voi aina aloittaa päänäytön painikkeesta.',
      },
      {
        question: 'Matka poikkeaa matkamittarista',
        answer: 'GPS-matka on lähellä, mutta ei tarkka. Korjaa ajon lopussa matkamittarin lukema kojelaudan mukaan.',
      },
      {
        question: 'Miten jätän ajon pois raportista?',
        answer: 'Avaa raportit, napauta ajoa ja merkitse se ”ei lasketa”. Sen kilometrit pitävät silti matkamittarin lukeman oikeana.',
      },
      {
        question: 'Miten lähetän ajopäiväkirjan kirjanpitäjälle?',
        answer: 'Napauta raporteissa raportin lähetystä. Saat valmiin PDF:n, jonka voit lähettää sähköpostilla tai jakaa.',
      },
      {
        question: 'Muistuttaako se, kun istun autoon?',
        answer: 'Kyllä. Kun puhelin yhdistyy CarPlayhin, Oma Auto lähettää ilmoituksen ja kysyy, aloitetaanko ajo. Ilmoitusten pitää olla sallittuja.',
      },
      {
        question: 'Mikä on kilometrikorvaus?',
        answer:
          'Vuonna 2026 verovapaa kilometrikorvaus on 0,55 €/km, eikä kuukausirajaa ole. Ehtona on ajopäiväkirja. Tarkat säännöt kertoo Verohallinto - kysy kirjanpitäjältäsi, miten ne koskevat sinua.',
      },
      {
        question: 'Paljonko se maksaa?',
        answer: '7 päivää ilmaiseksi, sitten 3,99 € kuukaudessa, 29 € vuodessa tai 39,99 € kertamaksuna. Peru milloin tahansa App Storen tai Google Playn tilauksista.',
      },
      {
        question: 'Missä tietoni ovat?',
        answer: 'Vain puhelimessasi, tiliä ei ole. Sovelluksen poistaminen poistaa kaiken, joten lähetä raportti joka kuukausi.',
      },
    ],
    contactTitle: 'Etkö löytänyt vastausta?',
    contactText: 'Kirjoita meille, vastaamme.',
  },
  notFound: {
    title: 'Väärä käännös.',
    text: 'Tätä sivua ei ole.',
    back: 'Etusivulle',
  },
};
