import { Dialog } from '@angular/cdk/dialog';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop';
import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
import { EditEntry, EditEntryData } from '../edit-entry/edit-entry';
import { Today } from '../today';
import { planWeek } from '../week-plan';

/** A drop target: one moment of one day. */
interface Cell {
  day: string;
  momentId: string | null;
}

/**
 * The meals of a week: the whole week as a grid on a large screen, one day at a time on a
 * phone. The URL holds the selected day, so it also says which week to show.
 */
@Component({
  selector: 'lib-week',
  imports: [
    TranslocoDirective,
    TranslocoDatePipe,
    RouterLink,
    PlanEntryCard,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
  ],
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

  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** The entry whose edit button gets the focus back once the entries are reloaded. */
  private readonly refocus = signal<string | null>(null);

  constructor() {
    // A moved entry is drawn again in its new cell: the focused button is gone with the old one.
    afterRenderEffect(() => {
      const id = this.refocus();
      if (id && !this.entries.isLoading()) {
        this.refocus.set(null);
        this.host.nativeElement
          .querySelector<HTMLElement>(`[data-edit="${id}"]`)
          ?.focus();
      }
    });
  }

  protected edit(entry: PlanEntry): void {
    this.dialog
      .open<PlanEntry, EditEntryData>(EditEntry, {
        data: {
          entry,
          days: this.days(),
          moments: this.moments.hasValue() ? this.moments.value() : [],
        },
        ariaLabelledBy: 'edit-entry-title',
      })
      .closed.subscribe((saved) => {
        if (!saved) {
          return;
        }
        this.entries.reload();
        this.refocus.set(saved.id);
        // A phone shows one day: show the one the entry moved to.
        if (saved.date !== this.selected()) {
          void this.router.navigate(['/planner'], {
            queryParams: { day: saved.date },
            replaceUrl: true,
          });
        }
      });
  }

  protected toggleEaten(entry: PlanEntry): Promise<void> {
    const eaten = !entry.eaten;
    return this.save({
      ...entry,
      eaten,
      eatenServings: eaten ? entry.servings : null,
    });
  }

  // « Autre » only gathers entries whose moment was deleted: nothing moves into it.
  protected readonly canDrop = (_drag: CdkDrag, drop: CdkDropList<Cell>) =>
    drop.data.momentId !== null;

  protected move(event: CdkDragDrop<Cell, Cell, PlanEntry>): Promise<void> {
    const { day, momentId } = event.container.data;
    const entry = event.item.data;
    if (entry.date === day && entry.momentId === momentId) {
      return Promise.resolve();
    }
    return this.save({ ...entry, date: day, momentId });
  }

  /**
   * Changed at once on screen, then saved. If saving fails, the entries are reloaded from the
   * server (the error toast says why).
   */
  private async save(changed: PlanEntry): Promise<void> {
    this.entries.update((entries) =>
      entries?.map((e) => (e.id === changed.id ? changed : e)),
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
