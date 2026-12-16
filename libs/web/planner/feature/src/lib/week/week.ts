import { Dialog } from '@angular/cdk/dialog';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import {
  MealPlanApi,
  mealMomentsResource,
  planEntriesResource,
} from '@recip-e-book/web-planner-data-access';
import { PlanEntry } from '@recip-e-book/web-planner-models';
import { PlanEntryCard } from '@recip-e-book/web-planner-ui';
import { delayedLoading } from '@recip-e-book/web-shared-util';
import { AddEntry, AddEntryData } from '../add-entry/add-entry';
import { addDays, isDay, mondayOf, toLocalDate, weekFrom } from '../days';
import { EditEntry } from '../edit-entry/edit-entry';
import { Today } from '../today';
import { WeekShopping, WeekShoppingData } from '../week-shopping/week-shopping';
import { planWeek } from '../week-plan';

/**
 * The meals of a week: the whole week as a grid on a large screen, one day at a time on a
 * phone. The URL holds the selected day, so it also says which week to show.
 */
@Component({
  selector: 'lib-week',
  imports: [TranslocoDirective, TranslocoDatePipe, RouterLink, PlanEntryCard],
  templateUrl: './week.html',
  styleUrl: './week.css',
})
export class Week {
  /** Query parameter; today when missing or not a day. */
  readonly day = input<string>();

  protected readonly today = inject(Today).day;
  protected readonly selected = computed(() => {
    const day = this.day();
    return isDay(day) ? day : this.today();
  });
  protected readonly previousWeek = computed(() =>
    addDays(this.selected(), -7),
  );
  protected readonly nextWeek = computed(() => addDays(this.selected(), 7));

  // A string: choosing another day of the same week doesn't load the entries again.
  private readonly monday = computed(() => mondayOf(this.selected()));
  private readonly days = computed(() => weekFrom(this.monday()));

  private readonly transloco = inject(TranslocoService);
  protected readonly period = computed(() =>
    new Intl.DateTimeFormat(this.transloco.activeLang(), {
      dateStyle: 'long',
    }).formatRange(toLocalDate(this.days()[0]), toLocalDate(this.days()[6])),
  );

  protected readonly moments = mealMomentsResource();
  protected readonly entries = planEntriesResource(() => ({
    from: this.monday(),
    to: addDays(this.monday(), 6),
  }));
  protected readonly failed = computed(
    () => !!this.moments.error() || !!this.entries.error(),
  );
  protected readonly waiting = computed(
    () =>
      !this.failed() && (!this.moments.hasValue() || !this.entries.hasValue()),
  );
  protected readonly skeleton = delayedLoading(this.waiting);

  // Shown without entries while they load, so changing week doesn't make the page jump.
  protected readonly plan = computed(() =>
    this.moments.hasValue()
      ? planWeek(
          this.days(),
          this.moments.value(),
          this.entries.hasValue() ? this.entries.value() : [],
        )
      : null,
  );

  private readonly api = inject(MealPlanApi);
  private readonly dialog = inject(Dialog);

  protected retry(): void {
    this.moments.reload();
    this.entries.reload();
  }

  protected add(day: string, momentId: string | null, place: string): void {
    this.dialog
      .open<boolean, AddEntryData>(AddEntry, {
        data: { day, momentId, place },
        ariaLabelledBy: 'add-entry-title',
      })
      .closed.subscribe((added) => added && this.entries.reload());
  }

  protected edit(entry: PlanEntry): void {
    this.dialog
      .open<boolean, PlanEntry>(EditEntry, {
        data: entry,
        ariaLabelledBy: 'edit-entry-title',
      })
      .closed.subscribe((saved) => saved && this.entries.reload());
  }

  protected shop(): void {
    if (!this.entries.hasValue()) {
      return;
    }
    this.dialog.open<unknown, WeekShoppingData>(WeekShopping, {
      data: {
        days: this.days(),
        entries: this.entries.value(),
        today: this.today(),
      },
      ariaLabelledBy: 'week-shopping-title',
    });
  }

  /**
   * Checked at once on screen, then saved. If saving fails, the entries are reloaded from the
   * server (the error toast says why).
   */
  protected async toggleEaten(entry: PlanEntry): Promise<void> {
    const eaten = !entry.eaten;
    const changed: PlanEntry = {
      ...entry,
      eaten,
      eatenServings: eaten ? entry.servings : null,
    };
    this.entries.update((entries) =>
      entries?.map((e) => (e.id === entry.id ? changed : e)),
    );
    try {
      await this.api.update(changed);
    } catch {
      this.entries.reload();
    }
  }

  protected async remove(entry: PlanEntry): Promise<void> {
    this.entries.update((entries) => entries?.filter((e) => e.id !== entry.id));
    try {
      await this.api.delete(entry.id);
    } catch {
      this.entries.reload();
    }
  }
}
