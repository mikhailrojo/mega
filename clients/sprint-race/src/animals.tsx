import Svg, { Circle, Ellipse, Polygon } from 'react-native-svg';

import { INK } from './constants';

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
];

export const getAnimal = (animalId: string): Animal => ANIMALS.find((animal) => animal.id === animalId) ?? ANIMALS[0];

type AvatarProps = { animal: Animal; size: number };

export const Avatar = ({ animal, size }: AvatarProps) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Circle cx={50} cy={50} r={50} fill={animal.tint} />
    {animal.polygons.map((shape) => <Polygon key={shape.points} points={shape.points} fill={shape.fill} strokeLinejoin="round" />)}
    {animal.ellipses.map((shape) => <Ellipse key={'e' + shape.cx} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={shape.fill} />)}
    <Circle cx={50} cy={58} r={27} fill={animal.face} />
    {animal.patches.map((shape) => <Ellipse key={'p' + shape.cx} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={shape.fill} />)}
    <Circle cx={40} cy={56} r={3} fill={animal.eye} />
    <Circle cx={60} cy={56} r={3} fill={animal.eye} />
    <Ellipse cx={50} cy={65} rx={3.2} ry={2.2} fill={INK} />
  </Svg>
);
