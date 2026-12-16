import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { PlanEntry, PlanEntryInput } from '@recip-e-book/web-planner-models';
import { firstValueFrom } from 'rxjs';

const url = (id: string) => `/api/plan-entries/${encodeURIComponent(id)}`;

/** Meal plan commands (writes), and the one-off read they need. Screens read through meal-plan-resources.ts. */
@Service()
export class MealPlanApi {
  private readonly http = inject(HttpClient);

  /** A one-off read of a day's entries, for a command that starts from one of them. */
  entriesOn(day: string): Promise<PlanEntry[]> {
    return firstValueFrom(
      this.http.get<PlanEntry[]>('/api/plan-entries', {
        params: { from: day, to: day },
      }),
    );
  }

  async add(entry: PlanEntryInput): Promise<void> {
    await firstValueFrom(this.http.post('/api/plan-entries', entry));
  }

  /** Replaces the whole entry: start from the one that was read. */
  async update(entry: PlanEntry): Promise<void> {
    const { date, momentId, recipeId, name, servings, eaten, eatenServings } =
      entry;
    const input: PlanEntryInput = {
      date,
      momentId,
      recipeId,
      name,
      servings,
      eaten,
      eatenServings,
    };
    await firstValueFrom(this.http.put(url(entry.id), input));
  }

  async delete(id: string): Promise<void> {
    await firstValueFrom(this.http.delete(url(id)));
  }
}
