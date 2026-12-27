import type { en } from './en.ts';

export const fi: typeof en = {
  nav: {
    how: 'Näin se toimii',
    features: 'Ominaisuudet',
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
    month: 'Joulukuu',
    taxFree: 'verovapaasti',
    workKm: '412 km työajoja',
    left: '550 € rajaan jäljellä 344 €',
    toClassify: 'Luokittelematta',
    swipeHint: 'oikealle työ, vasemmalle yksityinen',
    trips: [
      { route: 'Toimisto → Asiakas, Tartto', meta: '186 km · työajona: +93 €', kind: 'pending' },
      { route: 'Koti → Varasto, Rae', meta: '24 km · työ', kind: 'work' },
      { route: 'Varasto → Pankki, Kesklinn', meta: '9 km · työ', kind: 'work' },
      { route: 'Koti → Supermarket', meta: '6 km · yksityinen', kind: 'personal' },
    ],
    pdf: 'PDF valmis',
  },
  home: {
    meta: {
      title: 'Oma Auto - ajopäiväkirja Viroon, joka pitää itsensä',
      description:
        'Oma Auto tallentaa automatkasi, sinä pyyhkäiset työ- tai yksityisajon ja saat joka kuukausi valmiin virolaisen ajopäiväkirjan (sõidupäevik), jotta yrityksesi voi maksaa jopa 0,50 €/km verovapaasti.',
      socialTitle: 'Oma Auto - saa 550 € kuussa takaisin',
      socialDescription: 'Ajot tallentuvat itsestään. Valmis virolainen ajopäiväkirja joka kuukausi.',
    },
    hero: {
      badge: 'Sõidupäevik Viroon',
      titleStart: 'Saa ',
      titleAccent: '550 €',
      titleEnd: ' kuussa takaisin.',
      lead: 'Ajatko omalla autollasi virolaisen yrityksesi asioilla? Yritys voi maksaa jopa 0,50 € kilometriltä verovapaasti - jos pidät ajopäiväkirjaa. Oma Auto pitää sen puolestasi.',
      notePlain: 'Ei tiliä. Ajot pysyvät puhelimessa. ',
      noteAccent: 'Ei mainoksia.',
    },
    stats: [
      { value: '0,50 €', label: 'kilometriltä verovapaasti' },
      { value: '550 €', label: 'kuussa enintään' },
      { value: '0', label: 'tiliä tarvitaan' },
      { value: '3', label: 'kieltä sovelluksessa' },
    ],
    ticker: ['Ajot tallentuvat itsestään', 'Pyyhkäise: työ vai yksityinen', 'Matkamittari aina oikein', 'Kuukauden PDF', 'Rehellinen muutoshistoria', 'Haku kaupparekisteristä'],
    how: {
      eyebrow: 'Näin se toimii',
      title: 'Aja. Pyyhkäise. Lähetä.',
      steps: [
        {
          number: '01',
          title: 'Aja vain',
          text: 'Kun sijainti on sallittu ”Aina”, Oma Auto huomaa ajon itse, mittaa sen ja löytää, mistä lähdit ja minne pysähdyit. Tai aloita työajo yhdellä napautuksella.',
        },
        {
          number: '02',
          title: 'Pyyhkäise',
          text: 'Oikealle työ, vasemmalle yksityinen. Tai vastaa heti ajon jälkeen ilmoituksessa. Valitse tarkoitus: asiakas, varasto, pankki tai oma.',
        },
        {
          number: '03',
          title: 'Lähetä päiväkirja',
          text: 'Kuun lopussa PDF on valmis: kuljettaja, auto, päivämäärät, tarkoitus, matkamittarin lukema jokaisen ajon alussa ja lopussa, kilometrit yhteensä ja maksettava summa.',
        },
      ],
    },
    features: {
      eyebrow: 'Miksi Oma Auto',
      title: 'Kaikki, mitä verottaja kysyy. Ei enempää.',
      items: [
        {
          number: '01',
          title: 'Matkamittari aina oikein',
          text: 'Jokainen ajo, työ- tai yksityinen, siirtää matkamittaria eteenpäin. Korjaa lukema kojelaudan mukaan milloin tahansa - uudet ajot jatkuvat siitä.',
        },
        {
          number: '02',
          title: 'Rehellinen muutoshistoria',
          text: 'Muuta mitä tahansa ajoa myöhemmin. Jokainen muutos säilyy, joten päiväkirja kestää verotarkastuksen.',
        },
        {
          number: '03',
          title: 'Yksityisajot pysyvät omina',
          text: 'Ne eivät näy raportissa. Ne pitävät vain seuraavan työajon matkamittarin kunnossa.',
        },
        {
          number: '04',
          title: 'Yritys sekunnissa',
          text: 'Kirjoita nimi ja valitse yrityksesi Viron kaupparekisteristä.',
        },
        {
          number: '05',
          title: 'Lukitusnäytöllä',
          text: 'Käsin aloitetun ajon aikana matka näkyy suoraan lukitusnäytöllä. Laita puhelin pois.',
        },
        {
          number: '06',
          title: 'Pysyy puhelimessa',
          text: 'Ei tiliä, ei pilveä. Reitit ja ajot eivät koskaan lähde puhelimesta.',
        },
      ],
    },
    law: {
      eyebrow: 'Sääntö',
      title: 'Jopa 550 € kuussa verovapaasti.',
      text: 'Virossa yritys voi maksaa oman auton työajoista jopa 0,50 € kilometriltä ja enintään 550 € kuussa ilman veroja. Ehtona on ajopäiväkirja, jossa on jokaisen ajon päivämäärä, tarkoitus ja matkamittarin lukema alussa ja lopussa. Ilman sitä koko summa verotetaan palkkana.',
      note: 'Oma Auto auttaa pitämään päiväkirjaa, se ei ole veroneuvontaa. Raportti on virolaisen sõidupäevikin muodossa.',
    },
    cta: {
      title: 'Aloita päiväkirja tänään.',
      text: 'Ilmainen. Sovellus on viroksi, englanniksi ja venäjäksi.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto -tuki',
      description: 'Vastauksia yleisiin kysymyksiin ja yhteystiedot.',
    },
    eyebrow: 'Tuki',
    title: 'Miten voimme auttaa?',
    lead: 'Kirjoita meille - jokainen viesti menee suoraan kehittäjälle.',
    faq: [
      {
        question: 'Ajot eivät tallennu itsestään',
        answer:
          'Automaattiset ajot vaativat sijainnin ”Aina” (iPhone) tai ”Salli aina” (Android). Tarkista se puhelimen asetuksista. Ajon voi aina aloittaa myös käsin päänäkymästä.',
      },
      {
        question: 'Matka poikkeaa matkamittarista',
        answer: 'GPS-matka on lähellä, mutta ei tarkka. Korjaa ajon lopussa matkamittarin lukema kojelaudan mukaan.',
      },
      {
        question: 'Voiko ajoa muuttaa myöhemmin?',
        answer: 'Kyllä. Avaa ajo ja muuta sitä. Jokainen muutos säilyy muutoshistoriassa verotarkastusta varten.',
      },
      {
        question: 'Mikä on 0,50 €/km -raja?',
        answer:
          'Virossa yritys voi maksaa oman auton työajoista jopa 0,50 € kilometriltä ja enintään 550 € kuussa verovapaasti, jos ajopäiväkirjaa pidetään. Kysy kirjanpitäjältäsi, miten se koskee sinua.',
      },
      {
        question: 'Missä tietoni ovat?',
        answer: 'Vain puhelimessasi. Sovelluksen poistaminen poistaa kaiken, joten vie kuukauden päiväkirjat talteen.',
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
