import { Image } from 'react-native';
import type { ChanceLevel } from '../forecast/verdict';

type WidgetImages = {
  sceneImage: string;
  smallSceneImage: string;
  moonImage: string;
};

const MOON_PHASES_COUNT = 8;

const MEDIUM_SCENES: Record<ChanceLevel, number> = {
  quiet: require('../../assets/widget/scene-medium-quiet.png'),
  maybe: require('../../assets/widget/scene-medium-maybe.png'),
  likely: require('../../assets/widget/scene-medium-likely.png'),
};

const SMALL_SCENES: Record<ChanceLevel, number> = {
  quiet: require('../../assets/widget/scene-small-quiet.png'),
  maybe: require('../../assets/widget/scene-small-maybe.png'),
  likely: require('../../assets/widget/scene-small-likely.png'),
};

const MOONS: number[] = [
  require('../../assets/widget/moon-0.png'),
  require('../../assets/widget/moon-1.png'),
  require('../../assets/widget/moon-2.png'),
  require('../../assets/widget/moon-3.png'),
  require('../../assets/widget/moon-4.png'),
  require('../../assets/widget/moon-5.png'),
  require('../../assets/widget/moon-6.png'),
  require('../../assets/widget/moon-7.png'),
];

const getImageUri = (imageModule: number | undefined): string => (imageModule === undefined ? '' : (Image.resolveAssetSource(imageModule)?.uri ?? ''));

export const getWidgetImages = (chanceLevel: ChanceLevel, moonPhase: number): WidgetImages => ({
  sceneImage: getImageUri(MEDIUM_SCENES[chanceLevel]),
  smallSceneImage: getImageUri(SMALL_SCENES[chanceLevel]),
  moonImage: getImageUri(MOONS.at(Math.round(moonPhase * MOON_PHASES_COUNT) % MOON_PHASES_COUNT)),
});
