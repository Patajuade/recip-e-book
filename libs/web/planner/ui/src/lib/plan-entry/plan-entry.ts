import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { PlanEntry } from '@recip-e-book/web-planner-models';

/** One planned recipe or free item: eaten checkbox, edit and remove buttons. */
@Component({
  selector: 'lib-plan-entry',
  imports: [TranslocoDirective, RouterLink],
  templateUrl: './plan-entry.html',
  styleUrl: './plan-entry.css',
  host: { class: 'block' },
})
export class PlanEntryCard {
  readonly entry = input.required<PlanEntry>();

  readonly eatenToggled = output();
  readonly editRequested = output();
  readonly removeRequested = output();
}
