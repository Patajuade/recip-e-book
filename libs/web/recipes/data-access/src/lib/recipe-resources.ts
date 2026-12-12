import { httpResource } from '@angular/common/http';
import { RecipeDetails, RecipeSummary } from '@recip-e-book/web-recipes-models';
import { pagedResource } from '@recip-e-book/web-shared-util';

export interface RecipeListFilters {
  search?: string;
  tag?: string;
  /** Page size; the API's default (20) when missing. */
  limit?: number;
}

export function recipeListResource(
  filters: () => RecipeListFilters = () => ({}),
) {
  return pagedResource<RecipeSummary>(() => {
    const { search, tag, limit } = filters();
    const params: Record<string, string> = {};
    if (search) {
      params['search'] = search;
    }
    if (tag) {
      params['tag'] = tag;
    }
    if (limit) {
      params['limit'] = String(limit);
    }
    return { url: '/api/recipes', params };
  });
}

export function recipeDetailResource(id: () => string | undefined) {
  return httpResource<RecipeDetails>(() => {
    const recipeId = id();
    return recipeId
      ? `/api/recipes/${encodeURIComponent(recipeId)}`
      : undefined;
  });
}
