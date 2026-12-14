import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { MealMomentInput } from '@recip-e-book/web-planner-models';
import { firstValueFrom } from 'rxjs';

const url = (id: string) => `/api/meal-moments/${encodeURIComponent(id)}`;

/** Meal moment commands (writes). Reads go through meal-plan-resources.ts. */
@Service()
export class MealMomentApi {
  private readonly http = inject(HttpClient);

  /** Added at the end of the day. */
  async create(moment: MealMomentInput): Promise<void> {
    await firstValueFrom(this.http.post('/api/meal-moments', moment));
  }

  async rename(id: string, moment: MealMomentInput): Promise<void> {
    await firstValueFrom(this.http.put(url(id), moment));
  }

  /** Takes every moment of the user, in the new order. */
  async reorder(ids: string[]): Promise<void> {
    await firstValueFrom(this.http.put('/api/meal-moments/order', { ids }));
  }

  /** The entries of the moment stay on their day, without a moment. */
  async delete(id: string): Promise<void> {
    await firstValueFrom(this.http.delete(url(id)));
  }
}
