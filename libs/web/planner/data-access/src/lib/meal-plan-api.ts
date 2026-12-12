import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { PlanEntry, PlanEntryInput } from '@recip-e-book/web-planner-models';
import { firstValueFrom } from 'rxjs';

const url = (id: string) => `/api/plan-entries/${encodeURIComponent(id)}`;

/** Meal plan commands (writes). Reads go through meal-plan-resources.ts. */
@Service()
export class MealPlanApi {
  private readonly http = inject(HttpClient);

  async add(entry: PlanEntryInput): Promise<void> {
    await firstValueFrom(this.http.post('/api/plan-entries', entry));
  }

  /** Replaces the whole entry: start from the one that was read. */
  async update({ id, ...entry }: PlanEntry): Promise<void> {
    await firstValueFrom(this.http.put(url(id), entry));
  }

  async delete(id: string): Promise<void> {
    await firstValueFrom(this.http.delete(url(id)));
  }
}
