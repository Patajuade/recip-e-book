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
import { MealPlanApi } from '@recip-e-book/web-planner-data-access';
import { PlanEntry } from '@recip-e-book/web-planner-models';
import { LabeledField } from '@recip-e-book/web-shared-ui';

/**
 * Content of the dialog that edits an entry: its servings, the ones really eaten once it is
 * eaten, and the name of a free item. Closes with true once saved.
 */
@Component({
  selector: 'lib-edit-entry',
  imports: [TranslocoDirective, FormField, FormRoot, LabeledField],
  templateUrl: './edit-entry.html',
  styleUrl: './edit-entry.css',
  host: {
    class:
      'flex max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-xl',
  },
})
export class EditEntry {
  protected readonly entry = inject<PlanEntry>(DIALOG_DATA);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly api = inject(MealPlanApi);

  protected readonly failed = signal(false);

  private readonly value = signal({
    name: this.entry.name,
    servings: this.entry.servings,
    eatenServings: this.entry.eatenServings,
  });
  // Mirrors the API rules (PlanEntryInput).
  protected readonly editForm = form(
    this.value,
    (value) => {
      required(value.name);
      maxLength(value.name, 200);
      required(value.servings, { when: () => this.entry.recipeId !== null });
      min(value.servings, 1);
      max(value.servings, 100);
      min(value.eatenServings, 0.1);
      max(value.eatenServings, 100);
    },
    {
      submission: {
        action: async () => {
          this.failed.set(false);
          try {
            await this.api.update({ ...this.entry, ...this.value() });
            this.dialogRef.close(true);
          } catch {
            this.failed.set(true);
          }
          return undefined;
        },
      },
    },
  );
}
