import { httpResource } from '@angular/common/http';
import { MealMoment, PlanEntry } from '@recip-e-book/web-planner-models';

export function mealMomentsResource() {
  return httpResource<MealMoment[]>(() => '/api/meal-moments');
}

/** The entries of a period, both days included ("2026-12-14"). */
export function planEntriesResource(
  period: () => { from: string; to: string },
) {
  return httpResource<PlanEntry[]>(() => ({
    url: '/api/plan-entries',
    params: period(),
  }));
}
