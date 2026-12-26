import type { ForecastNight } from '../api/forecast';
import { getChanceLevel, type Verdict } from '../forecast/verdict';
import { formatChance, formatWeekday } from '../forecast/format';
import { getDotColor, getDotSize } from '../forecast/dots';
import type { AuroraWidgetProps } from './AuroraWidget';
import { getAuroraOpacity, getMoonShadowShift, getRayHeights } from './widget-scene';
import { getWidgetImages } from './widget-images';

type WidgetPropsInput = {
  nights: ForecastNight[];
  verdict: Verdict;
  placeName: string;
  locale: string;
};

const NO_CHANCE = '–';
const NEW_MOON_PHASE = 0;

export const getWidgetProps = ({ nights, verdict, placeName, locale }: WidgetPropsInput): AuroraWidgetProps => {
  const peakNight = verdict.peakIndex === null ? nights.at(0) : nights.at(verdict.peakIndex);
  const moonPhase = nights.at(0)?.moonPhase ?? NEW_MOON_PHASE;
  return {
    title: verdict.title,
    subtitle: verdict.subtitle,
    place: placeName,
    bestPercent: peakNight ? `${peakNight.chance}%` : NO_CHANCE,
    moonPhase,
    moonShadowShift: getMoonShadowShift(moonPhase),
    auroraOpacity: getAuroraOpacity(peakNight?.chance ?? 0),
    rayHeights: getRayHeights(peakNight?.chance ?? 0),
    nights: nights.map((night) => ({
      day: formatWeekday(night.date, 'short', locale),
      percent: formatChance(night.chance, night.confidence === 'outlook'),
      dotSize: getDotSize(night.chance),
      dotColor: getDotColor(night.chance),
    })),
    ...getWidgetImages(getChanceLevel(peakNight?.chance ?? 0), moonPhase),
  };
};
