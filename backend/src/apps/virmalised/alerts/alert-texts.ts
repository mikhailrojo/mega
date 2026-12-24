export type AlertLanguage = 'en' | 'et' | 'fi' | 'sv' | 'nb' | 'de' | 'ru';

export type AlertTexts = {
  tonightTitle: string;
  tonightBody: (time: string, look: string) => string;
  nowTitle: string;
  nowBody: (look: string) => string;
  lookNorth: string;
  lookSouth: string;
};

export const ALERT_TEXTS: Record<AlertLanguage, AlertTexts> = {
  en: {
    tonightTitle: 'Aurora tonight',
    tonightBody: (time, look) => `After ${time}. ${look}`,
    nowTitle: 'It’s happening',
    nowBody: (look) => `Go outside now. ${look}`,
    lookNorth: 'Look north.',
    lookSouth: 'Look south.',
  },
  et: {
    tonightTitle: 'Virmalised täna öösel',
    tonightBody: (time, look) => `Pärast ${time}. ${look}`,
    nowTitle: 'Virmalised on taevas',
    nowBody: (look) => `Mine kohe õue. ${look}`,
    lookNorth: 'Vaata põhja.',
    lookSouth: 'Vaata lõunasse.',
  },
  fi: {
    tonightTitle: 'Revontulia tänä yönä',
    tonightBody: (time, look) => `Klo ${time} jälkeen. ${look}`,
    nowTitle: 'Revontulet näkyvät nyt',
    nowBody: (look) => `Mene ulos nyt. ${look}`,
    lookNorth: 'Katso pohjoiseen.',
    lookSouth: 'Katso etelään.',
  },
  sv: {
    tonightTitle: 'Norrsken i natt',
    tonightBody: (time, look) => `Efter ${time}. ${look}`,
    nowTitle: 'Det händer nu',
    nowBody: (look) => `Gå ut nu. ${look}`,
    lookNorth: 'Titta norrut.',
    lookSouth: 'Titta söderut.',
  },
  nb: {
    tonightTitle: 'Nordlys i natt',
    tonightBody: (time, look) => `Etter ${time}. ${look}`,
    nowTitle: 'Det skjer nå',
    nowBody: (look) => `Gå ut nå. ${look}`,
    lookNorth: 'Se mot nord.',
    lookSouth: 'Se mot sør.',
  },
  de: {
    tonightTitle: 'Polarlichter heute Nacht',
    tonightBody: (time, look) => `Ab ${time}. ${look}`,
    nowTitle: 'Es geht los',
    nowBody: (look) => `Geh jetzt raus. ${look}`,
    lookNorth: 'Schau nach Norden.',
    lookSouth: 'Schau nach Süden.',
  },
  ru: {
    tonightTitle: 'Сияние сегодня ночью',
    tonightBody: (time, look) => `После ${time}. ${look}`,
    nowTitle: 'Началось',
    nowBody: (look) => `Выходи на улицу. ${look}`,
    lookNorth: 'Смотри на север.',
    lookSouth: 'Смотри на юг.',
  },
};
