import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { PlanEntry } from '@recip-e-book/web-planner-models';

/**
 * One planned recipe or free item: eaten checkbox, edit and remove buttons, and for a free item
 * a link to create its recipe, which then replaces it (planner route entries/:id/recipe).
 */
@Component({
  selector: 'lib-plan-entry',
  imports: [TranslocoDirective, RouterLink],
  templateUrl: './plan-entry.html',
  styleUrl: './plan-entry.css',
  host: { class: 'block' },
})
export class PlanEntryCard {
  readonly entry = input.required<PlanEntry>();

  protected readonly createRecipe = computed(() => {
    const { id, name, date } = this.entry();
    return {
      title: name,
      returnTo: `/planner/entries/${encodeURIComponent(id)}/recipe?day=${date}`,
    };
  });

  readonly eatenToggled = output();
  readonly editRequested = output();
  readonly removeRequested = output();
}
