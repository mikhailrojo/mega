import { MILESTONES } from './constants';

export const formatSpeed = (speed: number): string => speed.toFixed(1).replace('.', ',');

export const formatSeconds = (seconds: number): string => seconds.toFixed(1).replace('.', ',') + ' с';

export const getMilestoneLabel = (speed: number): string => {
  const passed = MILESTONES.filter((milestone) => milestone.speed <= speed).at(-1);
  return passed ? 'Быстрее ' + passed.name : '';
};

export const getDateLabel = (timestamp: number): string => {
  const date = new Date(timestamp);
  const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const isToday = date.toDateString() === new Date().toDateString();
  const day = isToday ? 'Сегодня' : date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  return day + ', ' + time;
};
