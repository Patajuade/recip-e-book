import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  max,
  maxLength,
  min,
  required,
} from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import { MealPlanApi } from '@recip-e-book/web-planner-data-access';
import { MealMoment, PlanEntry } from '@recip-e-book/web-planner-models';
import { LabeledField } from '@recip-e-book/web-shared-ui';

export interface EditEntryData {
  entry: PlanEntry;
  /** The days of the week shown: the entry can move to any of them. */
  days: string[];
  moments: MealMoment[];
}

/**
 * Content of the dialog that edits an entry: its day and moment (the keyboard way to move it),
 * the name of a free item, and the servings really eaten once it is eaten. The planned servings
 * are kept as they are. Closes with the saved entry.
 */
@Component({
  selector: 'lib-edit-entry',
  imports: [
    TranslocoDirective,
    TranslocoDatePipe,
    FormField,
    FormRoot,
    LabeledField,
  ],
  templateUrl: './edit-entry.html',
  styleUrl: './edit-entry.css',
  host: {
    class:
      'flex max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-xl',
  },
})
export class EditEntry {
  private readonly data = inject<EditEntryData>(DIALOG_DATA);
  protected readonly entry = this.data.entry;
  protected readonly days = this.data.days;
  protected readonly moments = this.data.moments;
  // An entry whose moment was deleted keeps « Autre » until it gets a moment.
  protected readonly withoutMoment = !this.moments.some(
    (moment) => moment.id === this.entry.momentId,
  );
  protected readonly dialogRef = inject<DialogRef<PlanEntry>>(DialogRef);
  private readonly api = inject(MealPlanApi);

  protected readonly failed = signal(false);

  private readonly value = signal({
    date: this.entry.date,
    // A select gives text: '' stands for no moment.
    momentId: this.withoutMoment ? '' : (this.entry.momentId ?? ''),
    name: this.entry.name,
    eatenServings: this.entry.eatenServings,
  });
  // Mirrors the API rules (PlanEntryInput).
  protected readonly editForm = form(
    this.value,
    (value) => {
      required(value.name);
      maxLength(value.name, 200);
      min(value.eatenServings, 0.1);
      max(value.eatenServings, 100);
    },
    {
      submission: {
        action: async () => {
          this.failed.set(false);
          const { momentId, ...rest } = this.value();
          const saved: PlanEntry = {
            ...this.entry,
            ...rest,
            momentId: momentId || null,
          };
          try {
            await this.api.update(saved);
            this.dialogRef.close(saved);
          } catch {
            this.failed.set(true);
          }
          return undefined;
        },
      },
    },
  );
}
