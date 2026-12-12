import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { MealPlanApi } from '@recip-e-book/web-planner-data-access';
import { PlanEntryInput } from '@recip-e-book/web-planner-models';
import {
  RecipeApi,
  recipeListResource,
  tagCatalogResource,
} from '@recip-e-book/web-recipes-data-access';
import { RecipeSummary } from '@recip-e-book/web-recipes-models';
import { debounceTime, map } from 'rxjs';

export interface AddEntryData {
  day: string;
  momentId: string | null;
  /** The day and the moment, as shown to the user. */
  place: string;
}

/** Enough to choose; more would make the user scroll instead of searching. */
const shownRecipes = 8;

/**
 * Content of the dialog that plans a meal: a click on a recipe found by the search or a course
 * filter adds it with the recipe's servings; the typed text can also be added as it is
 * (« pomme »). Closes with true once added.
 */
@Component({
  selector: 'lib-add-entry',
  imports: [TranslocoDirective],
  templateUrl: './add-entry.html',
  styleUrl: './add-entry.css',
  host: {
    class:
      'flex max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-xl',
  },
})
export class AddEntry {
  protected readonly data = inject<AddEntryData>(DIALOG_DATA);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly api = inject(MealPlanApi);
  private readonly recipeApi = inject(RecipeApi);

  protected readonly text = signal('');
  private readonly search = toSignal(
    toObservable(this.text).pipe(
      debounceTime(300),
      map((text) => text.trim()),
    ),
    { initialValue: '' },
  );

  // The API filters on one tag; the course tags are the ones that fit a meal.
  private readonly catalog = tagCatalogResource();
  protected readonly courses = computed(() =>
    this.catalog.hasValue()
      ? this.catalog
          .value()
          .filter((tag) => tag.category === 'course')
          .map((tag) => tag.key)
      : [],
  );
  protected readonly course = signal<string | null>(null);

  protected readonly recipes = recipeListResource(() => ({
    search: this.search(),
    tag: this.course() ?? undefined,
    limit: shownRecipes,
  }));

  protected readonly adding = signal(false);
  protected readonly failed = signal(false);

  protected toggleCourse(key: string): void {
    this.course.update((current) => (current === key ? null : key));
  }

  protected async addRecipe(recipe: RecipeSummary): Promise<void> {
    await this.add(async () => {
      const { servings } = await this.recipeApi.get(recipe.id);
      return { recipeId: recipe.id, servings: servings ?? 1 };
    });
  }

  protected async addFreeItem(name: string): Promise<void> {
    await this.add(async () => ({ name }));
  }

  private async add(
    meal: () => Promise<Pick<PlanEntryInput, 'recipeId' | 'name' | 'servings'>>,
  ): Promise<void> {
    if (this.adding()) {
      return;
    }
    this.adding.set(true);
    this.failed.set(false);
    try {
      await this.api.add({
        date: this.data.day,
        momentId: this.data.momentId,
        eaten: false,
        ...(await meal()),
      });
      this.dialogRef.close(true);
    } catch {
      this.failed.set(true);
    } finally {
      this.adding.set(false);
    }
  }
}
