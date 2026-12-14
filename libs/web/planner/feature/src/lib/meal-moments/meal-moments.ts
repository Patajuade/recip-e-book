import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import {
  FieldTree,
  form,
  FormField,
  FormRoot,
  maxLength,
  required,
  schema,
  validate,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import {
  MealMomentApi,
  mealMomentsResource,
} from '@recip-e-book/web-planner-data-access';
import { MealMoment, MealMomentInput } from '@recip-e-book/web-planner-models';
import {
  Confirmation,
  LabeledField,
  Toaster,
} from '@recip-e-book/web-shared-ui';
import { delayedLoading } from '@recip-e-book/web-shared-util';

// Mirrors the API rules (MealMomentInput): required, 50 characters at most.
const momentSchema = schema<MealMomentInput>((moment) => {
  required(moment.name);
  maxLength(moment.name, 50);
  // required() accepts spaces, the API doesn't.
  validate(moment.name, ({ value }) =>
    value() && !value().trim() ? { kind: 'required' } : undefined,
  );
});

/** The moments of the day: add, rename inline, reorder, delete after a confirmation. */
@Component({
  selector: 'lib-meal-moments',
  imports: [TranslocoDirective, RouterLink, FormField, FormRoot, LabeledField],
  templateUrl: './meal-moments.html',
  styleUrl: './meal-moments.css',
})
export class MealMoments {
  protected readonly moments = mealMomentsResource();
  protected readonly waiting = computed(
    () => this.moments.isLoading() && !this.moments.hasValue(),
  );
  protected readonly skeleton = delayedLoading(this.waiting);

  private readonly api = inject(MealMomentApi);
  private readonly confirmation = inject(Confirmation);
  private readonly toaster = inject(Toaster);
  private readonly transloco = inject(TranslocoService);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  // Failures that aren't about the name. Not submission errors: those block submit()
  // until a value changes, so a plain retry would do nothing.
  protected readonly createFailed = signal(false);
  protected readonly renameFailed = signal(false);

  protected readonly newMoment = signal<MealMomentInput>({ name: '' });
  protected readonly newMomentForm = form(this.newMoment, momentSchema, {
    submission: {
      action: async (newMomentForm) => {
        this.createFailed.set(false);
        try {
          await this.api.create(this.newMoment());
        } catch (error) {
          const fieldErrors = nameErrors(error, newMomentForm);
          this.createFailed.set(fieldErrors.length === 0);
          return fieldErrors;
        }
        this.newMomentForm().reset({ name: '' });
        // Reading before an order is saved would bring the old one back.
        await this.saving;
        this.moments.reload();
        return undefined;
      },
    },
  });

  /** Id of the moment being renamed, if any. */
  protected readonly renaming = signal<string | null>(null);
  protected readonly rename = signal<MealMomentInput>({ name: '' });
  protected readonly renameForm = form(this.rename, momentSchema, {
    submission: {
      action: async (renameForm) => {
        const id = this.renaming();
        if (!id) {
          return undefined;
        }
        const { name } = this.rename();
        this.renameFailed.set(false);
        try {
          await this.api.rename(id, { name });
        } catch (error) {
          const fieldErrors = nameErrors(error, renameForm);
          this.renameFailed.set(fieldErrors.length === 0);
          return fieldErrors;
        }
        this.moments.update((moments) =>
          moments?.map((m) => (m.id === id ? { ...m, name: name.trim() } : m)),
        );
        this.stopRename(id);
        return undefined;
      },
    },
  });

  protected startRename(moment: MealMoment): void {
    this.renameFailed.set(false);
    this.renameForm().reset({ name: moment.name });
    this.renaming.set(moment.id);
    this.focus('[data-rename-input]');
  }

  protected stopRename(id: string): void {
    this.renaming.set(null);
    this.focus(`[data-rename="${id}"]`);
  }

  /** Says where a moved moment now is, for screen readers. */
  protected readonly moved = signal('');
  // One request at a time: each holds the whole order, so the last one must arrive last.
  private saving = Promise.resolve();

  /** Moved at once on screen, then saved; the saved order comes back if that fails. */
  protected move(moment: MealMoment, offset: -1 | 1): void {
    const moments = [...(this.moments.value() ?? [])];
    const from = moments.findIndex((m) => m.id === moment.id);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= moments.length) {
      return;
    }
    moments.splice(to, 0, ...moments.splice(from, 1));
    this.moments.set(moments);
    this.moved.set(
      this.transloco.translate('planner.moments.moved', {
        name: moment.name,
        position: to + 1,
        count: moments.length,
      }),
    );

    // Moving a row takes the focus away, and the button is disabled at either end.
    const button = (direction: number) =>
      `[data-move="${moment.id}"][data-offset="${direction}"]:enabled`;
    this.focus(button(offset), button(-offset));

    const ids = moments.map((m) => m.id);
    this.saving = this.saving.then(async () => {
      try {
        await this.api.reorder(ids);
      } catch {
        this.moments.reload();
      }
    });
  }

  protected async delete(moment: MealMoment): Promise<void> {
    const confirmed = await this.confirmation.ask({
      title: this.transloco.translate('planner.moments.deleteTitle'),
      message: this.transloco.translate('planner.moments.deleteMessage', {
        name: moment.name,
      }),
      confirmLabel: this.transloco.translate('planner.moments.delete'),
    });
    if (!confirmed) {
      return;
    }
    try {
      await this.api.delete(moment.id);
    } catch (error) {
      // A 404 means it is already gone: the outcome the user asked for.
      if (!(error instanceof HttpErrorResponse && error.status === 404)) {
        this.toaster.show(
          this.transloco.translate('planner.moments.deleteFailed'),
        );
        return;
      }
    }
    this.toaster.show(this.transloco.translate('planner.moments.deleted'));
    this.moments.update((moments) =>
      moments?.filter((m) => m.id !== moment.id),
    );
    this.focus('h1');
  }

  /** Focuses the first of these elements found once the page is up to date. */
  private focus(...selectors: string[]): void {
    afterNextRender(
      () =>
        selectors
          .map((s) => this.host.nativeElement.querySelector<HTMLElement>(s))
          .find((element) => element)
          ?.focus(),
      { injector: this.injector },
    );
  }
}

/** The API's 400 errors on Name, placed under the field; empty for any other failure. */
function nameErrors(
  error: unknown,
  momentForm: FieldTree<MealMomentInput>,
): WithOptionalFieldTree<ValidationError>[] {
  const messages: string[] =
    error instanceof HttpErrorResponse && error.status === 400
      ? (error.error?.errors?.Name ?? [])
      : [];
  return messages.map((message) => ({
    kind: 'server',
    message,
    fieldTree: momentForm.name,
  }));
}
