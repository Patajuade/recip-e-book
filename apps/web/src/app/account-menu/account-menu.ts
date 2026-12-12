import {
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import {
  ConnectedPosition,
  STANDARD_DROPDOWN_ADJACENT_POSITIONS,
  STANDARD_DROPDOWN_BELOW_POSITIONS,
} from '@angular/cdk/overlay';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AccountSession } from '@recip-e-book/web-accounts-data-access';
import { LANGUAGES } from '@recip-e-book/web-shared-i18n';
import { ThemeMenu } from '@recip-e-book/web-shared-ui';
import { OpenOnClick } from './open-on-click';

/**
 * The account icon of the header: who is signed in, the language, the theme, and signing out
 * (or in). The account part waits for the session, unknown while offline.
 */
@Component({
  selector: 'app-account-menu',
  imports: [
    TranslocoDirective,
    RouterLink,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuGroup,
    CdkMenuItem,
    CdkMenuItemRadio,
    ThemeMenu,
    OpenOnClick,
  ],
  templateUrl: './account-menu.html',
  styleUrl: './account-menu.css',
})
export class AccountMenu {
  protected readonly session = inject(AccountSession);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  protected readonly languages = LANGUAGES;
  protected readonly activeLang = this.transloco.activeLang;
  // Beside the menu, or below the item when a phone has no room on either side.
  protected readonly themePositions: ConnectedPosition[] = [
    ...STANDARD_DROPDOWN_ADJACENT_POSITIONS,
    ...STANDARD_DROPDOWN_BELOW_POSITIONS,
  ];

  protected selectLanguage(lang: string): void {
    this.transloco.setActiveLang(lang);
  }

  protected async signOut(): Promise<void> {
    try {
      await this.session.signOut();
    } catch {
      // Still signed in; the HTTP error interceptor already shows why.
      return;
    }
    await this.router.navigateByUrl('/');
  }
}
