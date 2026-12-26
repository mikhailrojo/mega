export type MilestoneId = 'penguin' | 'mouse' | 'chicken' | 'squirrel' | 'elephant' | 'giraffe' | 'bolt';

export type Milestone = { id: MilestoneId; speed: number };

export const MILESTONES: Milestone[] = [
  { id: 'penguin', speed: 8 },
  { id: 'mouse', speed: 13 },
  { id: 'chicken', speed: 14 },
  { id: 'squirrel', speed: 20 },
  { id: 'elephant', speed: 25 },
  { id: 'giraffe', speed: 30 },
  { id: 'bolt', speed: 44 },
];

export const getPassedMilestones = (speed: number): Milestone[] => MILESTONES.filter((milestone) => milestone.speed <= speed);

export const getLastPassedMilestone = (speed: number): Milestone | undefined => getPassedMilestones(speed).at(-1);

export const getNextMilestone = (speed: number): Milestone | undefined => MILESTONES.find((milestone) => milestone.speed > speed);

export const getNewMilestone = (top: number, previousBest: number | null): Milestone | undefined => {
  const lastPassed = getLastPassedMilestone(top);
  return lastPassed && lastPassed.speed > (previousBest ?? 0) ? lastPassed : undefined;
};
