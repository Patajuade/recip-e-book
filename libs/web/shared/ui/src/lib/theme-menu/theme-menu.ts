import { CdkMenu, CdkMenuGroup, CdkMenuItemRadio } from '@angular/cdk/menu';
import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ACCENTS, ThemeSettings, THEMES } from './theme-settings';

/**
 * Menu to pick the background and the accent, each shown as a swatch. Meant to be opened by a
 * CdkMenuTrigger, for example as a submenu.
 */
@Component({
  selector: 'lib-theme-menu',
  imports: [TranslocoDirective, CdkMenu, CdkMenuGroup, CdkMenuItemRadio],
  templateUrl: './theme-menu.html',
  styleUrl: './theme-menu.css',
})
export class ThemeMenu {
  protected readonly settings = inject(ThemeSettings);
  protected readonly themes = THEMES;
  protected readonly accents = ACCENTS;
}
