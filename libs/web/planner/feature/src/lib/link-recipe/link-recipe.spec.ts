import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { PlanEntry } from '@recip-e-book/web-planner-models';
import { LinkRecipe } from './link-recipe';

const apple: PlanEntry = {
  id: 'apple-entry',
  date: '2026-12-16',
  momentId: 'noon',
  recipeId: null,
  name: 'apple',
  servings: null,
  eaten: false,
  eatenServings: null,
  recipeServings: null,
};

const DAY = '/api/plan-entries?from=2026-12-16&to=2026-12-16';

describe('LinkRecipe', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<LinkRecipe>;
  let element: HTMLElement;
  let navigate: ReturnType<typeof vi.fn>;

  function setup(query: { day?: string; recipe?: string }) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { common: { retry: 'Retry' } } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockResolvedValue(true) as unknown as ReturnType<typeof vi.fn>;
    fixture = TestBed.createComponent(LinkRecipe);
    fixture.componentRef.setInput('entryId', 'apple-entry');
    for (const [name, value] of Object.entries(query)) {
      fixture.componentRef.setInput(name, value);
    }
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  afterEach(() => http.verify());

  async function requestTo(method: string, url: string) {
    let request: ReturnType<HttpTestingController['expectOne']> | undefined;
    await vi.waitFor(() => {
      fixture.detectChanges();
      [request] = http.match(
        (r) => r.method === method && r.urlWithParams === url,
      );
      expect(request, `${method} ${url}`).toBeDefined();
    });
    return request as ReturnType<HttpTestingController['expectOne']>;
  }

  const shownWeek = () =>
    vi.waitFor(() =>
      expect(navigate).toHaveBeenCalledWith(['/planner'], {
        queryParams: { day: '2026-12-16' },
        replaceUrl: true,
      }),
    );

  it('replaces the free meal with the new recipe, then shows its week', async () => {
    setup({ day: '2026-12-16', recipe: 'apple-recipe' });

    (await requestTo('GET', DAY)).flush([apple]);
    (await requestTo('GET', '/api/recipes/apple-recipe')).flush({
      servings: 2,
    });
    const put = await requestTo('PUT', '/api/plan-entries/apple-entry');
    expect(put.request.body).toEqual({
      date: '2026-12-16',
      momentId: 'noon',
      recipeId: 'apple-recipe',
      name: 'apple',
      servings: 2,
      eaten: false,
      eatenServings: null,
    });
    put.flush(null);

    await shownWeek();
  });

  it('only shows the week when the form was cancelled', async () => {
    setup({ day: '2026-12-16' });

    await shownWeek();
  });

  it('leaves a meal that already has a recipe', async () => {
    setup({ day: '2026-12-16', recipe: 'apple-recipe' });

    (await requestTo('GET', DAY)).flush([
      { ...apple, recipeId: 'other-recipe' },
    ]);

    await shownWeek();
  });

  it('says when it failed, and tries again', async () => {
    setup({ day: '2026-12-16', recipe: 'apple-recipe' });

    (await requestTo('GET', DAY)).flush(null, {
      status: 500,
      statusText: 'Server error',
    });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.querySelector('.alert-error')).not.toBeNull();
    });
    expect(navigate).not.toHaveBeenCalled();

    element.querySelector<HTMLButtonElement>('button')?.click();
    (await requestTo('GET', DAY)).flush([]);
    await shownWeek();
  });
});
