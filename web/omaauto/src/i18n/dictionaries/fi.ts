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
    notCounted: 'ei mukana',
    trips: [
      { route: 'Toimisto → Asiakas, Tampere', km: '178 km', counted: true },
      { route: 'Koti → Varasto, Vantaa', km: '24 km', counted: true },
      { route: 'Varasto → Pankki, Kamppi', km: '9 km', counted: true },
      { route: 'Koti → Kauppa', km: '6 km', counted: false },
    ],
    sendReport: 'Vie',
    pdfName: 'ajopaivakirja-joulukuu.pdf',
  },
  home: {
    meta: {
      title: 'Oma Auto - ajopäiväkirja, joka pitää itsensä',
      description:
        'Oma Auto laskee työajojen kilometrit ja reitin GPS:llä ja pitää kuukausi- ja vuosiraportit käsillä PDF:nä ja Excelissä. Verovapaa kilometrikorvaus on 0,58 €/km vuonna 2027.',
      socialTitle: 'Oma Auto - 0,58 € jokaisesta työkilometristä',
      socialDescription: 'Yksi painike ajon aloittamiseen. Kuukausi- ja vuosiraportti aina käsillä.',
    },
    hero: {
      eyebrow: 'Ajopäiväkirja omalle autolle',
      titleStart: '',
      titleAccent: '0,58 €',
      titleEnd: ' jokaisesta työkilometristä.',
      lead: 'Ajatko omalla autollasi työasioissa? Työnantaja tai oma yrityksesi voi maksaa verovapaata kilometrikorvausta 0,58 €/km vuonna 2027 - kun ajopäiväkirja on kunnossa. Oma Auto pitää sen puolestasi.',
      note: 'Ei tiliä. Ajot pysyvät puhelimessasi.',
    },
    stats: [
      { value: '0,58 €', label: 'kilometriltä verovapaasti vuonna 2027' },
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
          text: 'Raporteissa näkyvät kaikki ajot. Jätä turhat pois tai lisää unohtunut ajo käsin.',
        },
        {
          title: 'Vie raportti',
          text: 'Kuukaudelta tai koko vuodelta, PDF:nä tai Excel-taulukkona.',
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
          title: 'Ajo alkaa ja päättyy itsestään',
          text: 'iPhonessa määrität automaattisen aloituksen kerran Pikakomennoissa: CarPlay, auton Bluetooth tai Ajaminen-tila. Ajo päättyy, kun olet perillä.',
        },
        {
          title: 'Sinä päätät, mikä lasketaan',
          text: 'Valitse ajossa ”Älä laske mukaan”, niin se jää pois raportista.',
        },
        {
          title: 'Raportti aina käsillä',
          text: 'Kuukaudelta ja vuodelta, PDF:nä tai Excelinä (CSV). Unohtuiko ajo? Lisää se käsin.',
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
      rules: [{ label: 'Kilometrikorvaus 2027', value: '0,58 €/km', detail: 'Verohallinnon päätös. Ei kuukausirajaa. Vuonna 2026 0,55 €/km.' }],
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
      text: '7 päivää ilmaiseksi. Sovellus on suomeksi, englanniksi, viroksi ja venäjäksi.',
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
        answer: 'Avaa raportit, napauta ajoa ja valitse ”Älä laske mukaan”. Sen kilometrit pitävät silti matkamittarin lukeman oikeana.',
      },
      {
        question: 'Miten lähetän ajopäiväkirjan kirjanpitäjälle?',
        answer: 'Valitse raporteissa kuukausi tai vuosi ja napauta vientikuvaketta. Saat PDF:n tai Excel-taulukon (CSV), jonka voit lähettää sähköpostilla tai jakaa.',
      },
      {
        question: 'Voiko ajo alkaa itsestään, kun istun autoon?',
        answer: 'Kyllä. Avaa iPhonessa Asetukset → Ajon automaattinen aloitus ja seuraa ohjeita: CarPlay, auton Bluetooth tai Ajaminen-tila. Androidissa voit lisätä pika-asetuksiin Aloita ajo -painikkeen.',
      },
      {
        question: 'Mikä on kilometrikorvaus?',
        answer:
          'Vuonna 2027 verovapaa kilometrikorvaus on 0,58 €/km (vuonna 2026 0,55 €/km), eikä kuukausirajaa ole. Ehtona on ajopäiväkirja. Tarkat säännöt kertoo Verohallinto - kysy kirjanpitäjältäsi, miten ne koskevat sinua.',
      },
      {
        question: 'Paljonko se maksaa?',
        answer: '7 päivää ilmaiseksi, sitten 3,99 € kuukaudessa, 29 € vuodessa tai 39,99 € kertamaksuna. Peru milloin tahansa App Storen tai Google Playn tilauksista.',
      },
      {
        question: 'Missä tietoni ovat?',
        answer: 'Vain puhelimessasi, tiliä ei ole. Sovelluksen poistaminen poistaa kaiken, joten vie raportti talteen säännöllisesti.',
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
