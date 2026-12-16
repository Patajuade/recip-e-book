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
import { Week } from './week';

const translations = {
  common: { cancel: 'Cancel' },
  planner: {
    week: { add: 'Add: {{day}}, {{moment}}', noMoment: 'Other' },
    entry: {
      eaten: 'Eaten: {{name}}',
      edit: 'Edit {{name}}',
      remove: 'Remove {{name}}',
      createRecipeNamed: 'Create the recipe {{name}}',
    },
    add: {
      freeItem: 'Add {{name}} alone',
      failed: 'Failed',
    },
  },
  tagCategories: { course: 'Course' },
  tags: { soup: 'Soups', dessert: 'Desserts' },
};

const RECIPES = '/api/recipes?limit=8';
const soupRecipe = {
  id: 'soup',
  title: 'Soup',
  totalTimeMinutes: null,
  tags: [],
};

const soup: PlanEntry = {
  id: 'soup-entry',
  date: '2026-12-16',
  momentId: 'noon',
  recipeId: 'soup',
  name: 'Soup',
  servings: 4,
  eaten: false,
  eatenServings: null,
  recipeServings: 4,
};

const THIS_WEEK = '/api/plan-entries?from=2026-12-14&to=2026-12-20';

describe('Week', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<Week>;
  let element: HTMLElement;

  async function setup(entries: PlanEntry[] = [soup]) {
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
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Week);
    fixture.componentRef.setInput('day', '2026-12-16');
    element = fixture.nativeElement;
    (await requestTo('/api/meal-moments')).flush([
      { id: 'noon', name: 'Noon' },
    ]);
    (await requestTo(THIS_WEEK)).flush(entries);
    await fixture.whenStable();
  }

  async function requestTo(url: string) {
    let request: ReturnType<HttpTestingController['expectOne']> | undefined;
    await vi.waitFor(() => {
      fixture.detectChanges();
      const [match] = http.match((r) => r.urlWithParams === url);
      expect(match).toBeDefined();
      request = match;
    });
    return request as ReturnType<HttpTestingController['expectOne']>;
  }

  const byLabel = (label: string, root: ParentNode = document) => {
    const found = root.querySelector<HTMLElement>(`[aria-label="${label}"]`);
    expect(found, label).not.toBeNull();
    return found as HTMLElement;
  };
  const button = (text: string) => {
    const found = [...document.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === text,
    );
    expect(found, text).toBeDefined();
    return found as HTMLButtonElement;
  };
  const eatenBox = () => byLabel('Eaten: Soup', element) as HTMLInputElement;

  it('shows the entries on their day', async () => {
    await setup();

    const wednesday = byLabel('Add: Wednesday, December 16, Noon').closest(
      'section',
    );
    expect(wednesday?.textContent).toContain('Soup');
    expect(element.querySelectorAll('lib-plan-entry')).toHaveLength(1);
  });

  it('loads another week, but not another day of the same week', async () => {
    await setup();

    fixture.componentRef.setInput('day', '2026-12-20');
    await fixture.whenStable();
    http.expectNone((r) => r.url === '/api/plan-entries');

    fixture.componentRef.setInput('day', '2026-12-21');
    await requestTo('/api/plan-entries?from=2026-12-21&to=2026-12-27');
  });

  it('checks an entry as eaten at once, with its planned servings', async () => {
    await setup();

    eatenBox().click();
    const request = await requestTo('/api/plan-entries/soup-entry');

    expect(eatenBox().checked).toBe(true);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      date: '2026-12-16',
      momentId: 'noon',
      recipeId: 'soup',
      name: 'Soup',
      servings: 4,
      eaten: true,
      eatenServings: 4,
    });
  });

  it('offers to edit a recipe only once eaten, a free item always', async () => {
    const apple: PlanEntry = {
      ...soup,
      id: 'apple-entry',
      recipeId: null,
      name: 'Apple',
      servings: null,
    };
    await setup([soup, apple]);

    const edit = (name: string) =>
      element.querySelector(`[aria-label="Edit ${name}"]`);
    expect(edit('Soup')).toBeNull();
    expect(edit('Apple')).not.toBeNull();

    eatenBox().click();
    await requestTo('/api/plan-entries/soup-entry');
    fixture.detectChanges();
    expect(edit('Soup')).not.toBeNull();
  });

  it('offers to create the recipe of a free item, to replace it', async () => {
    const apple: PlanEntry = {
      ...soup,
      id: 'apple-entry',
      recipeId: null,
      name: 'Apple pie',
      servings: null,
    };
    await setup([soup, apple]);

    expect(
      element.querySelector('[aria-label="Create the recipe Soup"]'),
    ).toBeNull();
    const link = byLabel('Create the recipe Apple pie', element);
    const url = new URL(link.getAttribute('href') ?? '', 'http://app');
    expect(url.pathname).toBe('/recipes/new');
    expect(url.searchParams.get('title')).toBe('Apple pie');
    expect(url.searchParams.get('returnTo')).toBe(
      '/planner/entries/apple-entry/recipe?day=2026-12-16',
    );
  });

  it('shows the saved entries again when checking fails', async () => {
    await setup();

    eatenBox().click();
    (await requestTo('/api/plan-entries/soup-entry')).flush(null, {
      status: 500,
      statusText: 'Server Error',
    });
    (await requestTo(THIS_WEEK)).flush([soup]);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(eatenBox().checked).toBe(false);
    });
  });

  it('removes an entry', async () => {
    await setup();

    byLabel('Remove Soup', element).click();
    const request = await requestTo('/api/plan-entries/soup-entry');

    expect(request.request.method).toBe('DELETE');
    expect(element.querySelector('lib-plan-entry')).toBeNull();
  });

  it('adds a free item, then shows it', async () => {
    await setup([]);

    byLabel('Add: Monday, December 14, Noon').click();
    (await requestTo(RECIPES)).flush({ items: [], nextCursor: null });
    const search = document.querySelector(
      'lib-add-entry input',
    ) as HTMLInputElement;
    search.value = ' apple ';
    search.dispatchEvent(new Event('input'));
    await vi.waitFor(() => button('Add apple alone').click());
    const request = await requestTo('/api/plan-entries');

    expect(request.request.body).toEqual({
      date: '2026-12-14',
      momentId: 'noon',
      name: 'apple',
      eaten: false,
    });
    request.flush({ id: 'apple-entry' });
    await requestTo(THIS_WEEK);
    await vi.waitFor(() =>
      expect(document.querySelector('lib-add-entry')).toBeNull(),
    );
  });

  it("adds a recipe in one click, with the recipe's servings", async () => {
    await setup([]);

    byLabel('Add: Monday, December 14, Noon').click();
    (await requestTo(RECIPES)).flush({ items: [soupRecipe], nextCursor: null });
    await vi.waitFor(() => button('Soup').click());
    (await requestTo('/api/recipes/soup')).flush({ id: 'soup', servings: 6 });
    const request = await requestTo('/api/plan-entries');

    expect(request.request.body).toEqual({
      date: '2026-12-14',
      momentId: 'noon',
      recipeId: 'soup',
      servings: 6,
      eaten: false,
    });
  });

  it('filters the recipes by course, one course at a time', async () => {
    await setup([]);

    byLabel('Add: Monday, December 14, Noon').click();
    (await requestTo('/api/tags')).flush([
      { key: 'soup', category: 'course' },
      { key: 'dessert', category: 'course' },
      { key: 'vegan', category: 'diet' },
    ]);
    await vi.waitFor(() => button('Soups').click());
    (await requestTo('/api/recipes?tag=soup&limit=8')).flush({
      items: [soupRecipe],
      nextCursor: null,
    });

    expect(button('Soups').getAttribute('aria-pressed')).toBe('true');
    expect(document.body.textContent).not.toContain('vegan');
    button('Soups').click();
    await requestTo(RECIPES);
    expect(button('Soups').getAttribute('aria-pressed')).toBe('false');
  });
});
