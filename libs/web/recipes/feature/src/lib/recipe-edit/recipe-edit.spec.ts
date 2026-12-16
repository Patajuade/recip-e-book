import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { RecipeEdit } from './recipe-edit';

describe('RecipeEdit, from another page', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<RecipeEdit>;
  let element: HTMLElement;
  let navigated: ReturnType<typeof vi.fn>;

  async function setup(inputs: { title?: string; returnTo?: string }) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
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
    navigated = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true) as unknown as ReturnType<typeof vi.fn>;
    fixture = TestBed.createComponent(RecipeEdit);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    element = fixture.nativeElement;
    (await requestTo('GET', '/api/tags')).flush([]);
    await fixture.whenStable();
  }

  async function requestTo(method: string, url: string) {
    let request: ReturnType<HttpTestingController['expectOne']> | undefined;
    await vi.waitFor(() => {
      fixture.detectChanges();
      [request] = http.match((r) => r.method === method && r.url === url);
      expect(request, `${method} ${url}`).toBeDefined();
    });
    return request as ReturnType<HttpTestingController['expectOne']>;
  }

  async function createAndGetUrl(): Promise<string> {
    element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    const created = await requestTo('POST', '/api/recipes');
    expect(created.request.body.title).toBe('pomme');
    created.flush({ id: 'new-recipe' });
    await vi.waitFor(() => expect(navigated).toHaveBeenCalled());
    return (navigated.mock.calls[0][0] as UrlTree).toString();
  }

  const returnTo = '/planner/entries/e1/recipe?day=2026-12-16';

  it('starts from the given title', async () => {
    await setup({ title: '  pomme ' });

    expect(element.querySelector<HTMLInputElement>('input')?.value).toBe(
      'pomme',
    );
  });

  it('goes back where it was asked, with the new recipe', async () => {
    await setup({ title: 'pomme', returnTo });

    expect(await createAndGetUrl()).toBe(`${returnTo}&recipe=new-recipe`);
    expect(navigated.mock.calls[0][1]).toEqual({ replaceUrl: true });
  });

  it('cancels back there too', async () => {
    await setup({ title: 'pomme', returnTo });

    const links = element.querySelectorAll('a');
    const cancel = links[links.length - 1];
    expect(cancel?.getAttribute('href')).toBe(returnTo);
  });

  for (const outside of [
    '//evil.example/x',
    '/\\evil.example',
    'https://evil.example',
  ]) {
    it(`never goes to ${outside}`, async () => {
      await setup({ title: 'pomme', returnTo: outside });

      expect(await createAndGetUrl()).toBe('/recipes/new-recipe');
    });
  }
});
