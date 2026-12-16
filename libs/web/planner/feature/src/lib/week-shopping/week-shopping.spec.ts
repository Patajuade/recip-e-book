import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { PlanEntry } from '@recip-e-book/web-planner-models';
import { WeekShopping, WeekShoppingData } from './week-shopping';

const translations = {
  common: { cancel: 'Cancel', close: 'Close' },
  forms: { errors: { required: 'Required' } },
  recipes: { addToList: { newList: 'New list', newListName: 'Name' } },
  planner: {
    shopping: {
      meals: '({{count}} meals)',
      servingsOf: 'Servings of {{name}}',
      withoutRecipe: 'No recipe: {{names}}.',
      newName: 'Week of {{date}}',
      noRecipes: 'No recipe',
      noneChosen: 'Check one',
      failed: 'Failed',
      add: 'Add',
      added: '{{count}} added to {{name}}.',
    },
  },
};

const entry = (
  id: string,
  date: string,
  recipe: { id: string; servings: number | null } | null,
  eaten = false,
): PlanEntry => ({
  id,
  date,
  momentId: null,
  recipeId: recipe?.id ?? null,
  name: id,
  servings: null,
  eaten,
  eatenServings: null,
  recipeServings: recipe?.servings ?? null,
});

const soup = { id: 'soup-recipe', servings: 4 };
// Today is Wednesday 16: Monday's soup is past, the salad already eaten.
const entries = [
  entry('Soup', '2026-12-14', soup),
  entry('Soup', '2026-12-16', soup),
  entry('Soup', '2026-12-17', soup),
  entry('Salad', '2026-12-17', { id: 'salad-recipe', servings: 2 }, true),
  entry('Curry', '2026-12-18', { id: 'curry-recipe', servings: null }),
  entry('apple', '2026-12-18', null),
  entry('Pie', '2026-12-19', { id: 'pie-recipe', servings: 6 }),
];
const days = [14, 15, 16, 17, 18, 19, 20].map((d) => `2026-12-${d}`);

const LISTS = '/api/shopping-lists?limit=50';

describe('WeekShopping', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<WeekShopping>;
  let element: HTMLElement;
  const close = vi.fn();

  async function setup(lists = [{ id: 'list-1', name: 'Groceries' }]) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: translations },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideTranslocoLocale({ langToLocaleMapping: { en: 'en-US' } }),
        {
          provide: DIALOG_DATA,
          useValue: {
            days,
            entries,
            today: '2026-12-16',
          } satisfies WeekShoppingData,
        },
        { provide: DialogRef, useValue: { close } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(WeekShopping);
    element = fixture.nativeElement;
    (await requestTo(LISTS)).flush({
      items: lists.map((list) => ({ ...list, itemCount: 0, checkedCount: 0 })),
      nextCursor: null,
    });
    await fixture.whenStable();
  }

  afterEach(() => http.verify());

  async function requestTo(url: string) {
    let request: ReturnType<HttpTestingController['expectOne']> | undefined;
    await vi.waitFor(() => {
      fixture.detectChanges();
      [request] = http.match((r) => r.urlWithParams === url);
      expect(request, url).toBeDefined();
    });
    return request as ReturnType<HttpTestingController['expectOne']>;
  }

  const checkbox = (text: string) => {
    const label = [...element.querySelectorAll('label')].find((l) =>
      l.textContent?.includes(text),
    );
    expect(label, text).toBeDefined();
    return label?.querySelector('input') as HTMLInputElement;
  };
  const shownRecipes = () =>
    [...element.querySelectorAll('li > label')].map((label) =>
      label.textContent?.replace(/\s+/g, ' ').trim(),
    );
  const servingsOf = (name: string) => {
    const input = [...element.querySelectorAll('li')]
      .find((li) => li.textContent?.includes(name))
      ?.querySelector<HTMLInputElement>('input[type=number]');
    return input ?? null;
  };
  const eventually = (check: () => void) =>
    vi.waitFor(() => {
      fixture.detectChanges();
      check();
    });
  const submit = async () => {
    element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await fixture.whenStable();
  };

  it('lists each recipe planned from today once, for its own servings', async () => {
    await setup();

    expect(checkbox('Mon, Dec 14').checked).toBe(false);
    expect(checkbox('Wed, Dec 16').checked).toBe(true);
    expect(checkbox('Sun, Dec 20').checked).toBe(true);
    // Monday's soup doesn't count; the eaten salad isn't there.
    expect(shownRecipes()).toEqual(['Soup (2 meals)', 'Curry', 'Pie']);
    expect(servingsOf('Soup')?.value).toBe('4');
    // Without the recipe's servings, nothing to scale.
    expect(servingsOf('Curry')).toBeNull();
    expect(element.textContent).toContain('No recipe: apple.');
  });

  it('follows the chosen days', async () => {
    await setup();

    checkbox('Mon, Dec 14').click();
    checkbox('Sat, Dec 19').click();
    await fixture.whenStable();

    expect(shownRecipes()).toEqual(['Soup (3 meals)', 'Curry']);
  });

  it('adds the checked recipes, each once, for the servings to cook', async () => {
    await setup();
    const input = servingsOf('Soup') as HTMLInputElement;
    input.value = '8';
    input.dispatchEvent(new Event('input'));
    checkbox('Pie').click();
    await fixture.whenStable();

    await submit();
    const request = await requestTo('/api/shopping-lists/list-1/recipes/batch');
    expect(request.request.body).toEqual({
      recipes: [
        { recipeId: 'soup-recipe', servings: 8 },
        { recipeId: 'curry-recipe', servings: null },
      ],
    });
    request.flush({ itemsAdded: 5 });

    await eventually(() =>
      expect(document.activeElement?.textContent).toContain(
        '5 added to Groceries.',
      ),
    );
  });

  it('creates the new list with a name ready, then adds to it', async () => {
    await setup([]);

    await submit();
    const created = await requestTo('/api/shopping-lists');
    expect(created.request.body).toEqual({ name: 'Week of December 14' });
    created.flush({ id: 'new-list' });

    (await requestTo('/api/shopping-lists/new-list/recipes/batch')).flush({
      itemsAdded: 3,
    });
    (await requestTo(LISTS)).flush({ items: [], nextCursor: null });

    await eventually(() =>
      expect(element.textContent).toContain('3 added to Week of December 14.'),
    );
  });

  it('asks for a recipe when none is checked, and sends nothing', async () => {
    await setup();

    for (const name of ['Soup', 'Curry', 'Pie']) {
      checkbox(name).click();
    }
    await submit();

    expect(element.querySelector('[role=alert]')?.textContent).toContain(
      'Check one',
    );
    http.expectNone((r) => r.url.endsWith('/recipes/batch'));
  });

  it('says when adding failed, and tries again on a plain click', async () => {
    await setup();

    await submit();
    (await requestTo('/api/shopping-lists/list-1/recipes/batch')).flush(null, {
      status: 500,
      statusText: 'Server error',
    });
    await eventually(() =>
      expect(element.querySelector('[role=alert]')?.textContent).toContain(
        'Failed',
      ),
    );

    await submit();
    (await requestTo('/api/shopping-lists/list-1/recipes/batch')).flush({
      itemsAdded: 5,
    });
    await eventually(() =>
      expect(element.textContent).toContain('5 added to Groceries.'),
    );
  });
});
