import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { AccountSession } from '@recip-e-book/web-accounts-data-access';
import { getTranslocoModule } from '../../testing/transloco-testing';
import { AccountMenu } from './account-menu';

describe('AccountMenu', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AccountMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountMenu, getTranslocoModule()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AccountMenu);
    await fixture.whenStable();
  });

  const trigger = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'button',
    ) as HTMLButtonElement;
  const items = () =>
    [...document.querySelectorAll<HTMLElement>('[role^=menuitem]')].map(
      (item) => item.textContent?.trim(),
    );

  async function answer(session: {
    email: string | null;
    registrationOpen: boolean;
  }) {
    http.expectOne('/api/auth/session').flush(session);
    await TestBed.inject(AccountSession).ready;
    await fixture.whenStable();
  }

  async function open() {
    trigger().click();
    await fixture.whenStable();
  }

  it('offers the language and the theme while the session is unknown', async () => {
    await open();

    expect(trigger().getAttribute('aria-label')).toBe(
      'Account and preferences',
    );
    expect(items()).toEqual(['English ✓', 'Français', 'Theme ›']);
    http.expectOne('/api/auth/session').flush({
      email: null,
      registrationOpen: false,
    });
  });

  it('offers to sign in to a visitor', async () => {
    await answer({ email: null, registrationOpen: false });
    await open();

    const link = document.querySelector('a[role=menuitem]');
    expect(link?.getAttribute('href')).toBe('/account/sign-in');
  });

  it('shows the email and signs out someone signed in', async () => {
    await answer({ email: 'a@example.com', registrationOpen: false });
    await open();

    expect(trigger().getAttribute('aria-label')).toBe(
      'Account and preferences: a@example.com',
    );
    expect(document.querySelector('[role=menu]')?.textContent).toContain(
      'a@example.com',
    );
    const signOut = [
      ...document.querySelectorAll<HTMLElement>('[role=menuitem]'),
    ].find((item) => item.textContent?.trim() === 'Sign out');
    signOut?.click();

    // The session waits for its first answer before posting.
    await vi.waitFor(() =>
      expect(http.expectOne('/api/auth/logout').request.method).toBe('POST'),
    );
  });

  it('switches the language', async () => {
    await answer({ email: null, registrationOpen: false });
    await open();

    const french = document.querySelector<HTMLElement>(
      '[role=menuitemradio][lang=fr]',
    );
    french?.click();

    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('fr');
    await fixture.whenStable();
    expect(document.querySelector('[role=menu]')).toBeNull();
    await open();
    expect(
      document
        .querySelector('[role=menuitemradio][lang=fr]')
        ?.getAttribute('aria-checked'),
    ).toBe('true');
  });

  it('keeps the theme submenu open when its item is clicked after a hover', async () => {
    await answer({ email: null, registrationOpen: false });
    await open();
    const theme = [
      ...document.querySelectorAll<HTMLElement>('[role=menuitem]'),
    ].find((item) => item.textContent?.includes('Theme')) as HTMLElement;

    theme.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    theme.click();
    await fixture.whenStable();

    expect(theme.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelectorAll('[role=menu]')).toHaveLength(2);
  });
});
