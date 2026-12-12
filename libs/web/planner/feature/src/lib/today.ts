import { DOCUMENT, inject, Service, signal } from '@angular/core';
import { localDay } from './days';

/** The current day, updated when the app comes back on screen: an installed app stays open for days. */
@Service()
export class Today {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal(localDay(new Date()));
  readonly day = this.current.asReadonly();

  constructor() {
    this.document.addEventListener('visibilitychange', () =>
      this.current.set(localDay(new Date())),
    );
  }
}
