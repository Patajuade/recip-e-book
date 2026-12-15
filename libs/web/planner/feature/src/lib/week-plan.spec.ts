import { PlanEntry } from '@recip-e-book/web-planner-models';
import { planWeek } from './week-plan';

const entry = (
  name: string,
  date: string,
  momentId: string | null,
): PlanEntry => ({
  id: name,
  date,
  momentId,
  recipeId: null,
  name,
  servings: null,
  eaten: false,
  eatenServings: null,
  recipeServings: null,
});

const days = ['2026-12-14', '2026-12-15'];
const moments = [
  { id: 'noon', name: 'Noon' },
  { id: 'evening', name: 'Evening' },
];

const names = (plan: ReturnType<typeof planWeek>) =>
  plan.days.map((day) =>
    day.slots.map((slot) => slot.entries.map((e) => e.name)),
  );

describe('planWeek', () => {
  it('places the entries by day and moment, in their order', () => {
    const plan = planWeek(days, moments, [
      entry('soup', '2026-12-14', 'evening'),
      entry('bread', '2026-12-14', 'evening'),
      entry('pizza', '2026-12-15', 'noon'),
    ]);

    expect(plan.slots.map((slot) => slot.name)).toEqual(['Noon', 'Evening']);
    expect(names(plan)).toEqual([
      [[], ['soup', 'bread']],
      [['pizza'], []],
    ]);
  });

  it('adds a last slot for entries without a known moment', () => {
    const plan = planWeek(days, moments, [
      entry('apple', '2026-12-14', null),
      entry('cake', '2026-12-15', 'deleted meanwhile'),
    ]);

    expect(plan.slots.map((slot) => slot.id)).toEqual([
      'noon',
      'evening',
      null,
    ]);
    expect(names(plan)).toEqual([
      [[], [], ['apple']],
      [[], [], ['cake']],
    ]);
  });

  it('always has a slot, even without any moment', () => {
    expect(planWeek(days, [], []).slots).toEqual([{ id: null, name: null }]);
  });
});
