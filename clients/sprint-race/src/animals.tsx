import Svg, { Circle, Ellipse, Polygon } from 'react-native-svg';

import { INK } from './constants';
import { EMPTY_LOOK, LookLayer } from './looks';
import type { Look } from './looks';

type AnimalEllipse = { cx: number; cy: number; rx: number; ry: number; fill: string };
type AnimalPolygon = { points: string; fill: string };

export type Animal = {
  id: string;
  name: string;
  tint: string;
  face: string;
  eye: string;
  polygons: AnimalPolygon[];
  ellipses: AnimalEllipse[];
  patches: AnimalEllipse[];
};

export const CODE_ANIMAL_IDS = ['cat', 'bunny', 'bear', 'fox', 'panda', 'frog'];

export const ANIMALS: Animal[] = [
  { id: 'cat', name: 'Котик', tint: '#F6EFE6', face: '#E9C9A0', eye: INK,
    polygons: [{ points: '26,46 30,18 48,36', fill: '#E9C9A0' }, { points: '74,46 70,18 52,36', fill: '#E9C9A0' }], ellipses: [], patches: [] },
  { id: 'bunny', name: 'Зайка', tint: '#F1EEF6', face: '#E2DAEE', eye: INK, polygons: [],
    ellipses: [{ cx: 40, cy: 26, rx: 7, ry: 20, fill: '#E2DAEE' }, { cx: 60, cy: 26, rx: 7, ry: 20, fill: '#E2DAEE' }], patches: [] },
  { id: 'bear', name: 'Мишка', tint: '#F3ECE6', face: '#CFAE8E', eye: INK, polygons: [],
    ellipses: [{ cx: 29, cy: 37, rx: 11, ry: 11, fill: '#CFAE8E' }, { cx: 71, cy: 37, rx: 11, ry: 11, fill: '#CFAE8E' }], patches: [] },
  { id: 'fox', name: 'Лиса', tint: '#FBEDE4', face: '#F0A779', eye: INK,
    polygons: [{ points: '24,50 27,14 47,34', fill: '#F0A779' }, { points: '76,50 73,14 53,34', fill: '#F0A779' }], ellipses: [],
    patches: [{ cx: 50, cy: 68, rx: 13, ry: 9, fill: '#FFF6EF' }] },
  { id: 'panda', name: 'Панда', tint: '#EEF1F2', face: '#FFFFFF', eye: '#FFFFFF', polygons: [],
    ellipses: [{ cx: 29, cy: 37, rx: 10, ry: 10, fill: INK }, { cx: 71, cy: 37, rx: 10, ry: 10, fill: INK }],
    patches: [{ cx: 40, cy: 56, rx: 7, ry: 8, fill: INK }, { cx: 60, cy: 56, rx: 7, ry: 8, fill: INK }] },
  { id: 'frog', name: 'Лягушка', tint: '#EAF3E6', face: '#A9D39A', eye: INK, polygons: [],
    ellipses: [{ cx: 35, cy: 36, rx: 12, ry: 12, fill: '#A9D39A' }, { cx: 65, cy: 36, rx: 12, ry: 12, fill: '#A9D39A' }], patches: [] },
  { id: 'dog', name: 'Пёсик', tint: '#F3EEE8', face: '#D9B08C', eye: INK, polygons: [],
    ellipses: [{ cx: 27, cy: 52, rx: 9, ry: 17, fill: '#A97C55' }, { cx: 73, cy: 52, rx: 9, ry: 17, fill: '#A97C55' }],
    patches: [{ cx: 50, cy: 67, rx: 9, ry: 6, fill: '#F1DCC6' }] },
  { id: 'pig', name: 'Хрюша', tint: '#FCE9EC', face: '#F6B9C4', eye: INK,
    polygons: [{ points: '28,42 31,20 46,34', fill: '#F29BAB' }, { points: '72,42 69,20 54,34', fill: '#F29BAB' }], ellipses: [],
    patches: [{ cx: 50, cy: 67, rx: 9, ry: 6.5, fill: '#F29BAB' }] },
  { id: 'lion', name: 'Лёва', tint: '#FFF1DA', face: '#F4C877', eye: INK, polygons: [],
    ellipses: [{ cx: 50, cy: 56, rx: 38, ry: 38, fill: '#D98F3A' }],
    patches: [{ cx: 50, cy: 67, rx: 9, ry: 6, fill: '#FBE3B0' }] },
  { id: 'tiger', name: 'Тигрёнок', tint: '#FFEBDD', face: '#F4A55A', eye: INK, polygons: [],
    ellipses: [{ cx: 31, cy: 37, rx: 10, ry: 10, fill: '#F4A55A' }, { cx: 69, cy: 37, rx: 10, ry: 10, fill: '#F4A55A' }],
    patches: [{ cx: 50, cy: 38, rx: 2.2, ry: 5, fill: INK }, { cx: 31, cy: 58, rx: 5, ry: 1.6, fill: INK }, { cx: 69, cy: 58, rx: 5, ry: 1.6, fill: INK }, { cx: 50, cy: 67, rx: 10, ry: 7, fill: '#FFF6EF' }] },
  { id: 'koala', name: 'Коала', tint: '#EEF0F3', face: '#B9BEC7', eye: INK, polygons: [],
    ellipses: [{ cx: 26, cy: 40, rx: 14, ry: 14, fill: '#B9BEC7' }, { cx: 74, cy: 40, rx: 14, ry: 14, fill: '#B9BEC7' }, { cx: 26, cy: 40, rx: 8, ry: 8, fill: '#E6C9D0' }, { cx: 74, cy: 40, rx: 8, ry: 8, fill: '#E6C9D0' }],
    patches: [{ cx: 50, cy: 64, rx: 6, ry: 8, fill: INK }] },
  { id: 'unicorn', name: 'Единорог', tint: '#F6EEFB', face: '#FFFFFF', eye: INK,
    polygons: [{ points: '44,34 50,6 56,34', fill: '#F5C542' }, { points: '29,44 32,22 44,34', fill: '#F1E4F7' }, { points: '71,44 68,22 56,34', fill: '#F1E4F7' }], ellipses: [],
    patches: [{ cx: 36, cy: 64, rx: 4, ry: 2.5, fill: '#F7C6DA' }, { cx: 64, cy: 64, rx: 4, ry: 2.5, fill: '#F7C6DA' }] },
];

export const getAnimal = (animalId: string): Animal => ANIMALS.find((animal) => animal.id === animalId) ?? ANIMALS[0];

type AvatarProps = { animal: Animal; size: number; look?: Look };

export const Avatar = ({ animal, size, look = EMPTY_LOOK }: AvatarProps) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Circle cx={50} cy={50} r={50} fill={look.color ?? animal.tint} />
    {animal.polygons.map((shape) => <Polygon key={shape.points} points={shape.points} fill={shape.fill} strokeLinejoin="round" />)}
    {animal.ellipses.map((shape) => <Ellipse key={'e' + shape.cx + shape.rx} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={shape.fill} />)}
    <Circle cx={50} cy={58} r={27} fill={animal.face} />
    {animal.patches.map((shape) => <Ellipse key={'p' + shape.cx + shape.cy} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={shape.fill} />)}
    <Circle cx={40} cy={56} r={3} fill={animal.eye} />
    <Circle cx={60} cy={56} r={3} fill={animal.eye} />
    <Ellipse cx={50} cy={65} rx={3.2} ry={2.2} fill={INK} />
    <LookLayer look={look} />
  </Svg>
);
