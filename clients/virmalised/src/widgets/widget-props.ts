import type { ForecastNight } from '../api/forecast';
import type { Verdict } from '../forecast/verdict';
import { formatChance, formatWeekday } from '../forecast/format';
import { getDotColor, getDotSize } from '../forecast/dots';
import type { AuroraWidgetProps } from './AuroraWidget';

type WidgetPropsInput = {
  nights: ForecastNight[];
  verdict: Verdict;
  placeName: string;
  locale: string;
};

const NO_CHANCE = '–';

export const getWidgetProps = ({ nights, verdict, placeName, locale }: WidgetPropsInput): AuroraWidgetProps => {
  const peakNight = verdict.peakIndex === null ? nights.at(0) : nights.at(verdict.peakIndex);
  return {
    title: verdict.title,
    subtitle: verdict.subtitle,
    place: placeName,
    bestPercent: peakNight ? `${peakNight.chance}%` : NO_CHANCE,
    nights: nights.map((night) => ({
      day: formatWeekday(night.date, 'short', locale),
      percent: formatChance(night.chance, night.confidence === 'outlook'),
      dotSize: getDotSize(night.chance),
      dotColor: getDotColor(night.chance),
    })),
  };
};
