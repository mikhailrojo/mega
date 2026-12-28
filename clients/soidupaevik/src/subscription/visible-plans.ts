import { PLANS, type Plan } from './plans';

export const getVisiblePlans = (offeredPlans: Plan[]): Plan[] =>
  offeredPlans.length === 0 ? PLANS : PLANS.filter((plan) => offeredPlans.includes(plan));

export const getChosenPlan = (visiblePlans: Plan[], chosenPlan: Plan): Plan => (visiblePlans.includes(chosenPlan) ? chosenPlan : (visiblePlans.at(0) ?? chosenPlan));
