import {
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { MealPlanApi } from '@recip-e-book/web-planner-data-access';
import { RecipeApi } from '@recip-e-book/web-recipes-data-access';
import { isDay } from '../days';

/**
 * Where the new recipe form comes back after « Créer la recette » on a free meal
 * (/planner/entries/:entryId/recipe?day=&recipe=): replaces that meal with the new recipe,
 * then shows its week. Without a recipe (the form was cancelled), only shows the week.
 */
@Component({
  selector: 'lib-link-recipe',
  imports: [TranslocoDirective, RouterLink],
  templateUrl: './link-recipe.html',
  styleUrl: './link-recipe.css',
})
export class LinkRecipe implements OnInit {
  readonly entryId = input.required<string>();
  /** Query parameters. */
  readonly day = input<string>();
  readonly recipe = input<string>();

  private readonly api = inject(MealPlanApi);
  private readonly recipeApi = inject(RecipeApi);
  private readonly router = inject(Router);

  protected readonly week = computed(() => {
    const day = this.day();
    return isDay(day) ? { day } : {};
  });
  protected readonly failed = signal(false);

  ngOnInit(): void {
    void this.link();
  }

  protected async link(): Promise<void> {
    this.failed.set(false);
    const day = this.day();
    const recipeId = this.recipe();
    try {
      if (recipeId && isDay(day)) {
        const entry = (await this.api.entriesOn(day)).find(
          (e) => e.id === this.entryId(),
        );
        // Deleted meanwhile, or already a recipe: nothing to replace.
        if (entry && !entry.recipeId) {
          const { servings } = await this.recipeApi.get(recipeId);
          // As when planning a recipe; the API takes the recipe's title as the name.
          await this.api.update({
            ...entry,
            recipeId,
            servings: servings ?? 1,
          });
        }
      }
      await this.router.navigate(['/planner'], {
        queryParams: this.week(),
        replaceUrl: true,
      });
    } catch {
      this.failed.set(true);
    }
  }
}
