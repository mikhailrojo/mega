import { describe, expect, it } from 'vitest';

import { getLastPassedMilestone, getNewMilestone, getNextMilestone } from './milestones';

describe('milestones', () => {
  it('finds the last passed and the next animal for a speed', () => {
    expect(getLastPassedMilestone(21)?.id).toBe('squirrel');
    expect(getNextMilestone(21)?.id).toBe('elephant');
    expect(getLastPassedMilestone(5)).toBeUndefined();
  });

  it('reports a new animal only when the run passes one above the previous record', () => {
    expect(getNewMilestone(25.4, 22)?.id).toBe('elephant');
    expect(getNewMilestone(23, 21)).toBeUndefined();
    expect(getNewMilestone(9, null)?.id).toBe('penguin');
  });
});
