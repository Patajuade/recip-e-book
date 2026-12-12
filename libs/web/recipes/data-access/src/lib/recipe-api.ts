import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { RecipeDetails, RecipeInput } from '@recip-e-book/web-recipes-models';
import { firstValueFrom } from 'rxjs';

/**
 * Recipe commands (writes), and a one-off read for code that needs a recipe once. Pages read
 * through the resources in recipe-resources.ts.
 */
@Service()
export class RecipeApi {
  private readonly http = inject(HttpClient);

  get(id: string): Promise<RecipeDetails> {
    return firstValueFrom(
      this.http.get<RecipeDetails>(`/api/recipes/${encodeURIComponent(id)}`),
    );
  }

  async create(recipe: RecipeInput): Promise<string> {
    const { id } = await firstValueFrom(
      this.http.post<{ id: string }>('/api/recipes', recipe),
    );
    return id;
  }

  async update(id: string, recipe: RecipeInput): Promise<void> {
    await firstValueFrom(
      this.http.put(`/api/recipes/${encodeURIComponent(id)}`, recipe),
    );
  }

  async delete(id: string): Promise<void> {
    await firstValueFrom(
      this.http.delete(`/api/recipes/${encodeURIComponent(id)}`),
    );
  }
}
