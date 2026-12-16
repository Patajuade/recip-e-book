import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import {
  applyEach,
  disabled,
  form,
  FormField,
  FormRoot,
  hidden,
  max,
  maxLength,
  min,
  required,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import { PlanEntry } from '@recip-e-book/web-planner-models';
import {
  ShoppingListApi,
  shoppingListsResource,
} from '@recip-e-book/web-shopping-data-access';
import { LabeledField } from '@recip-e-book/web-shared-ui';
import { toLocalDate } from '../days';

export interface WeekShoppingData {
  /** The 7 days of the week. */
  days: string[];
  entries: PlanEntry[];
  today: string;
}

/** Radio value of the "New list" choice; other values are list ids. */
const NEW_LIST = 'new';

interface RecipeChoice {
  recipeId: string;
  name: string;
  included: boolean;
  /** Servings to cook; prefilled with the recipe's own. */
  servings: number | null;
  /** The recipe's own servings; null when unknown (quantities can't be scaled). */
  recipeServings: number | null;
}

interface WeekShoppingValue {
  days: { day: string; included: boolean }[];
  recipes: RecipeChoice[];
  target: string;
  newName: string;
}

interface Added {
  listId: string;
  listName: string;
  count: number;
}

/**
 * Content of the dialog that copies the ingredients of the week's planned recipes into a
 * shopping list. Each recipe comes once, for the servings to cook: planning soup on two
 * evenings doesn't mean cooking it twice. Meals already eaten don't count.
 */
@Component({
  selector: 'lib-week-shopping',
  imports: [
    TranslocoDirective,
    TranslocoDatePipe,
    RouterLink,
    FormField,
    FormRoot,
    LabeledField,
  ],
  templateUrl: './week-shopping.html',
  styleUrl: './week-shopping.css',
  host: {
    class:
      'flex max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-xl',
  },
})
export class WeekShopping {
  private readonly data = inject<WeekShoppingData>(DIALOG_DATA);
  protected readonly dialogRef = inject(DialogRef);
  protected readonly newList = NEW_LIST;

  // As in the recipe's dialog: the 50 most recently updated lists, the likely targets.
  protected readonly lists = shoppingListsResource(50);

  private readonly api = inject(ShoppingListApi);
  private readonly injector = inject(Injector);
  private readonly transloco = inject(TranslocoService);

  private readonly planned = this.data.entries.filter((entry) => !entry.eaten);

  protected readonly value = linkedSignal<
    string | undefined,
    WeekShoppingValue
  >({
    // Defaults to the first list once they are loaded; later reloads keep the user's choice.
    source: () =>
      this.lists.hasValue()
        ? (this.lists.items()[0]?.id ?? NEW_LIST)
        : undefined,
    computation: (defaultTarget, previous) =>
      previous?.source !== undefined
        ? previous.value
        : {
            days: defaultDays(this.data.days, this.data.today),
            recipes: recipesOf(this.planned),
            target: defaultTarget ?? NEW_LIST,
            newName: this.transloco.translate('planner.shopping.newName', {
              date: new Intl.DateTimeFormat(this.transloco.getActiveLang(), {
                day: 'numeric',
                month: 'long',
              }).format(toLocalDate(this.data.days[0])),
            }),
          },
  });

  private readonly chosenDays = computed(
    () =>
      new Set(
        this.value()
          .days.filter((day) => day.included)
          .map((day) => day.day),
      ),
  );
  private readonly onChosenDays = computed(() =>
    this.planned.filter((entry) => this.chosenDays().has(entry.date)),
  );
  /** How many meals each recipe is planned for on the chosen days. */
  protected readonly meals = computed(() => {
    const meals = new Map<string, number>();
    for (const { recipeId } of this.onChosenDays()) {
      if (recipeId) {
        meals.set(recipeId, (meals.get(recipeId) ?? 0) + 1);
      }
    }
    return meals;
  });
  /** Free items (« pomme ») and deleted recipes: nothing to copy. */
  protected readonly withoutRecipe = computed(() => [
    ...new Set(
      this.onChosenDays()
        .filter((entry) => !entry.recipeId)
        .map((entry) => entry.name),
    ),
  ]);

  protected readonly added = signal<Added | null>(null);
  private readonly addedMessage =
    viewChild<ElementRef<HTMLElement>>('addedMessage');

  /** No recipe checked when submitting; forgotten once the recipes change. */
  protected readonly noneChosen = linkedSignal({
    source: () => this.value().recipes,
    computation: () => false,
  });
  /**
   * A failure that isn't about a field (server down, list or recipe deleted…). Kept out of the
   * form's submission errors: those make the form invalid until a value changes, which would
   * block a plain retry.
   */
  protected readonly failed = signal(false);

  protected readonly shopForm = form(
    this.value,
    (value) => {
      required(value.newName, {
        when: ({ valueOf }) => valueOf(value.target) === NEW_LIST,
      });
      maxLength(value.newName, 100);
      applyEach(value.recipes, (recipe) => {
        // Hidden fields don't count for the form's validity.
        hidden(recipe, {
          when: ({ valueOf }) => !this.meals().has(valueOf(recipe.recipeId)),
        });
        disabled(recipe.servings, {
          when: ({ valueOf }) => !valueOf(recipe.included),
        });
        min(recipe.servings, 1);
        max(recipe.servings, 100);
      });
    },
    {
      submission: {
        action: async (shopForm) => {
          this.failed.set(false);
          const chosen = this.value().recipes.filter(
            (recipe) => recipe.included && this.meals().has(recipe.recipeId),
          );
          this.noneChosen.set(chosen.length === 0);
          if (chosen.length === 0) {
            return undefined;
          }
          const { target, newName } = this.value();
          let listId = target;
          let listName = this.lists.hasValue()
            ? this.lists.items().find((list) => list.id === target)?.name
            : undefined;
          try {
            if (target === NEW_LIST) {
              listName = newName.trim();
              listId = await this.api.create({ name: newName });
              // A retry after a failed add must reuse this list, not create a second one.
              this.value.update((v) => ({ ...v, target: listId, newName: '' }));
              this.lists.reload();
            }
            const count = await this.api.addRecipes(
              listId,
              chosen.map((recipe) => ({
                recipeId: recipe.recipeId,
                servings: recipe.servings,
              })),
            );
            this.added.set({ listId, listName: listName ?? '', count });
          } catch (error) {
            if (error instanceof HttpErrorResponse && error.status === 404) {
              // The list was deleted meanwhile: show the current lists again.
              this.lists.reload();
            }
            const nameErrors =
              error instanceof HttpErrorResponse && error.status === 400
                ? (error.error?.errors?.Name as string[] | undefined)
                : undefined;
            this.failed.set(!nameErrors);
            return nameErrors?.map((message) => ({
              kind: 'server',
              message,
              fieldTree: shopForm.newName,
            }));
          }
          // The submit button is gone: move the focus to the outcome so it is announced.
          afterNextRender(() => this.addedMessage()?.nativeElement.focus(), {
            injector: this.injector,
          });
          return undefined;
        },
      },
    },
  );
}

/** From today on in the current week; the whole week when it is past or to come. */
function defaultDays(days: string[], today: string) {
  const current = days.includes(today);
  return days.map((day) => ({ day, included: !current || day >= today }));
}

/** Each planned recipe once, in the order of its first meal. */
function recipesOf(entries: PlanEntry[]): RecipeChoice[] {
  const recipes = new Map<string, RecipeChoice>();
  for (const entry of entries) {
    if (entry.recipeId && !recipes.has(entry.recipeId)) {
      recipes.set(entry.recipeId, {
        recipeId: entry.recipeId,
        name: entry.name,
        included: true,
        servings: entry.recipeServings,
        recipeServings: entry.recipeServings,
      });
    }
  }
  return [...recipes.values()];
}
