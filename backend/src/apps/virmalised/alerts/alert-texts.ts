export type AlertLanguage = 'en' | 'et' | 'fi' | 'sv' | 'nb' | 'de' | 'ru';

export type AlertTexts = {
  tonightTitle: string;
  tonightBody: (time: string, look: string) => string;
  nowTitle: string;
  nowBody: (look: string) => string;
  liveTitle: string;
  liveBody: (station: string, look: string) => string;
  lookNorth: string;
  lookSouth: string;
};

export const ALERT_TEXTS: Record<AlertLanguage, AlertTexts> = {
  en: {
    tonightTitle: 'Aurora tonight',
    tonightBody: (time, look) => `After ${time}. ${look}`,
    nowTitle: 'It’s happening',
    nowBody: (look) => `Go outside now. ${look}`,
    liveTitle: 'Aurora detected right now',
    liveBody: (station, look) => `The ${station} station sees it and your sky is clear. ${look}`,
    lookNorth: 'Look north.',
    lookSouth: 'Look south.',
  },
  et: {
    tonightTitle: 'Virmalised täna öösel',
    tonightBody: (time, look) => `Pärast ${time}. ${look}`,
    nowTitle: 'Virmalised on taevas',
    nowBody: (look) => `Mine kohe õue. ${look}`,
    liveTitle: 'Virmalised just praegu tuvastatud',
    liveBody: (station, look) => `${station} jaam näeb neid ja sinu kohal on selge taevas. ${look}`,
    lookNorth: 'Vaata põhja.',
    lookSouth: 'Vaata lõunasse.',
  },
  fi: {
    tonightTitle: 'Revontulia tänä yönä',
    tonightBody: (time, look) => `Klo ${time} jälkeen. ${look}`,
    nowTitle: 'Revontulet näkyvät nyt',
    nowBody: (look) => `Mene ulos nyt. ${look}`,
    liveTitle: 'Revontulia havaittu juuri nyt',
    liveBody: (station, look) => `Asema ${station} näkee ne, ja taivas yläpuolellasi on selkeä. ${look}`,
    lookNorth: 'Katso pohjoiseen.',
    lookSouth: 'Katso etelään.',
  },
  sv: {
    tonightTitle: 'Norrsken i natt',
    tonightBody: (time, look) => `Efter ${time}. ${look}`,
    nowTitle: 'Det händer nu',
    nowBody: (look) => `Gå ut nu. ${look}`,
    liveTitle: 'Norrsken upptäckt just nu',
    liveBody: (station, look) => `Stationen i ${station} ser det och himlen över dig är klar. ${look}`,
    lookNorth: 'Titta norrut.',
    lookSouth: 'Titta söderut.',
  },
  nb: {
    tonightTitle: 'Nordlys i natt',
    tonightBody: (time, look) => `Etter ${time}. ${look}`,
    nowTitle: 'Det skjer nå',
    nowBody: (look) => `Gå ut nå. ${look}`,
    liveTitle: 'Nordlys oppdaget akkurat nå',
    liveBody: (station, look) => `Stasjonen i ${station} ser det, og himmelen over deg er klar. ${look}`,
    lookNorth: 'Se mot nord.',
    lookSouth: 'Se mot sør.',
  },
  de: {
    tonightTitle: 'Polarlichter heute Nacht',
    tonightBody: (time, look) => `Ab ${time}. ${look}`,
    nowTitle: 'Es geht los',
    nowBody: (look) => `Geh jetzt raus. ${look}`,
    liveTitle: 'Polarlicht gerade entdeckt',
    liveBody: (station, look) => `Die Station ${station} sieht es und dein Himmel ist klar. ${look}`,
    lookNorth: 'Schau nach Norden.',
    lookSouth: 'Schau nach Süden.',
  },
  ru: {
    tonightTitle: 'Сияние сегодня ночью',
    tonightBody: (time, look) => `После ${time}. ${look}`,
    nowTitle: 'Началось',
    nowBody: (look) => `Выходи на улицу. ${look}`,
    liveTitle: 'Сияние засекли прямо сейчас',
    liveBody: (station, look) => `Станция ${station} его видит, а над тобой ясно. ${look}`,
    lookNorth: 'Смотри на север.',
    lookSouth: 'Смотри на юг.',
  },
};
