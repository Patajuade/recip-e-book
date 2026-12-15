import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MealMoments } from './meal-moments';

const translations = {
  common: { cancel: 'Cancel' },
  forms: { errors: { required: 'Required' } },
  planner: {
    moments: {
      create: 'Add',
      save: 'Save',
      saveFailed: 'Not saved',
      up: 'Up {{name}}',
      down: 'Down {{name}}',
      moved: '{{name}}: {{position}} of {{count}}',
      renameNamed: 'Rename {{name}}',
      delete: 'Delete',
      deleteNamed: 'Delete {{name}}',
    },
  },
};

const day = [
  { id: 'a', name: 'Morning' },
  { id: 'b', name: 'Noon' },
  { id: 'c', name: 'Evening' },
];

describe('MealMoments', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<MealMoments>;
  let element: HTMLElement;

  beforeEach(async () => {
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
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MealMoments);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    (await requestTo('GET', '/api/meal-moments')).flush(day);
    await fixture.whenStable();
  });

  async function requestTo(method: string, url: string) {
    let request: ReturnType<HttpTestingController['expectOne']> | undefined;
    await vi.waitFor(() => {
      fixture.detectChanges();
      [request] = http.match((r) => r.method === method && r.url === url);
      expect(request, `${method} ${url}`).toBeDefined();
    });
    return request as ReturnType<HttpTestingController['expectOne']>;
  }

  const byLabel = (label: string) => {
    const found = element.querySelector<HTMLButtonElement>(
      `[aria-label="${label}"]`,
    );
    expect(found, label).not.toBeNull();
    return found as HTMLButtonElement;
  };
  const button = (text: string, root: ParentNode = element) =>
    [...root.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement;
  const names = () =>
    [...element.querySelectorAll('li > span')].map((s) => s.textContent);
  const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  it('moves a moment at once, keeping the focus and saying where it is', async () => {
    byLabel('Down Morning').click();
    await fixture.whenStable();

    expect(names()).toEqual(['Noon', 'Morning', 'Evening']);
    expect(document.activeElement).toBe(byLabel('Down Morning'));
    expect(element.querySelector('[role=status]')?.textContent).toBe(
      'Morning: 2 of 3',
    );
    const request = await requestTo('PUT', '/api/meal-moments/order');
    expect(request.request.body).toEqual({ ids: ['b', 'a', 'c'] });
  });

  it('moves the focus to the other arrow at the end of the list', async () => {
    byLabel('Down Noon').click();
    await fixture.whenStable();

    expect(byLabel('Down Noon').disabled).toBe(true);
    expect(document.activeElement).toBe(byLabel('Up Noon'));
  });

  it('saves quick moves one after the other, in order', async () => {
    byLabel('Down Morning').click();
    await fixture.whenStable();
    byLabel('Down Morning').click();
    await fixture.whenStable();

    const first = await requestTo('PUT', '/api/meal-moments/order');
    expect(first.request.body).toEqual({ ids: ['b', 'a', 'c'] });
    expect(http.match('/api/meal-moments/order')).toHaveLength(0);
    first.flush(null);

    const second = await requestTo('PUT', '/api/meal-moments/order');
    expect(second.request.body).toEqual({ ids: ['b', 'c', 'a'] });
  });

  it('brings the saved order back when saving fails', async () => {
    byLabel('Down Morning').click();
    (await requestTo('PUT', '/api/meal-moments/order')).flush(null, {
      status: 500,
      statusText: 'Server Error',
    });
    (await requestTo('GET', '/api/meal-moments')).flush(day);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(names()).toEqual(['Morning', 'Noon', 'Evening']);
    });
  });

  it('adds a moment, then loads the list again', async () => {
    type(element.querySelector('input') as HTMLInputElement, 'Brunch');
    button('Add').click();
    const request = await requestTo('POST', '/api/meal-moments');

    expect(request.request.body).toEqual({ name: 'Brunch' });
    request.flush({ id: 'd' });
    await requestTo('GET', '/api/meal-moments');
  });

  it('refuses a name made of spaces without asking the API', async () => {
    type(element.querySelector('input') as HTMLInputElement, '   ');
    button('Add').click();
    await fixture.whenStable();

    expect(element.querySelector('form')?.textContent).toContain('Required');
    expect(http.match('/api/meal-moments')).toHaveLength(0);
  });

  it('renames a moment, from a focused field', async () => {
    byLabel('Rename Noon').click();
    await fixture.whenStable();
    const input = element.querySelector('li input') as HTMLInputElement;

    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('Noon');
    type(input, 'Lunch');
    button('Save').click();
    const request = await requestTo('PUT', '/api/meal-moments/b');
    expect(request.request.body).toEqual({ name: 'Lunch' });
    request.flush(null);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(names()).toEqual(['Morning', 'Lunch', 'Evening']);
      expect(document.activeElement).toBe(byLabel('Rename Lunch'));
    });
  });

  it('deletes a moment only once confirmed', async () => {
    byLabel('Delete Noon').click();
    const dialog = await vi.waitFor(() => {
      const found = document.querySelector('[role=alertdialog]');
      expect(found).not.toBeNull();
      return found as HTMLElement;
    });
    expect(http.match('/api/meal-moments/b')).toHaveLength(0);

    button('Delete', dialog).click();
    (await requestTo('DELETE', '/api/meal-moments/b')).flush(null);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(names()).toEqual(['Morning', 'Evening']);
    });
  });
});
