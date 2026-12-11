import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  form,
  FormField,
  FormRoot,
  max,
  min,
  required,
  schema,
} from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';
import { MealPlanApi } from '@recip-e-book/web-planner-data-access';
import { PlanEntryInput } from '@recip-e-book/web-planner-models';
import {
  recipeDetailResource,
  recipeListResource,
} from '@recip-e-book/web-recipes-data-access';
import { RecipeSummary } from '@recip-e-book/web-recipes-models';
import { LabeledField } from '@recip-e-book/web-shared-ui';
import { debounceTime, map } from 'rxjs';

export interface AddEntryData {
  day: string;
  momentId: string | null;
  /** The day and the moment, as shown to the user. */
  place: string;
}

interface Servings {
  servings: number | null;
}

// Mirrors the API rules (PlanEntryInput).
const servingsSchema = schema<Servings>((value) => {
  required(value.servings);
  min(value.servings, 1);
  max(value.servings, 100);
});

/**
 * Content of the dialog that plans a meal: a search finds a recipe, then asks for its servings;
 * the typed text can also be added as it is (« pomme »). Closes with true once added.
 */
@Component({
  selector: 'lib-add-entry',
  imports: [TranslocoDirective, FormField, FormRoot, LabeledField],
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
  private readonly injector = inject(Injector);

  protected readonly text = signal('');
  private readonly search = toSignal(
    toObservable(this.text).pipe(
      debounceTime(300),
      map((text) => text.trim()),
    ),
    { initialValue: '' },
  );
  // The first page only: without a search, the latest recipes.
  protected readonly recipes = recipeListResource(() => ({
    search: this.search(),
  }));

  protected readonly chosen = signal<RecipeSummary | null>(null);
  private readonly recipe = recipeDetailResource(() => this.chosen()?.id);

  private readonly value = linkedSignal<number | undefined, Servings>({
    // Proposes the recipe's servings once they are loaded, unless the user was faster.
    source: () =>
      this.recipe.hasValue() ? (this.recipe.value().servings ?? 1) : undefined,
    computation: (recipeServings, previous) => ({
      servings: previous?.value.servings ?? recipeServings ?? null,
    }),
  });
  protected readonly servingsForm = form(this.value, servingsSchema, {
    submission: {
      action: async () => {
        const recipeId = this.chosen()?.id;
        await this.add({ recipeId, servings: this.value().servings });
        return undefined;
      },
    },
  });

  protected readonly adding = signal(false);
  protected readonly failed = signal(false);

  private readonly searchBox =
    viewChild<ElementRef<HTMLInputElement>>('searchBox');
  private readonly servingsBox = viewChild('servingsBox', {
    read: ElementRef<HTMLInputElement>,
  });

  // The focused button goes away with its step: the focus moves to the next step's field.
  protected choose(recipe: RecipeSummary | null): void {
    this.failed.set(false);
    this.servingsForm().reset({ servings: null });
    this.chosen.set(recipe);
    afterNextRender(
      () =>
        (recipe ? this.servingsBox() : this.searchBox())?.nativeElement.focus(),
      { injector: this.injector },
    );
  }

  protected async add(
    meal: Pick<PlanEntryInput, 'recipeId' | 'name' | 'servings'>,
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
        ...meal,
      });
      this.dialogRef.close(true);
    } catch {
      this.failed.set(true);
    } finally {
      this.adding.set(false);
    }
  }
}
