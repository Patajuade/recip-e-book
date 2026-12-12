import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Directive, inject } from '@angular/core';

/**
 * A submenu trigger that a click opens and never closes. The CDK opens a submenu when the mouse
 * enters its item and toggles it on click, so hovering then clicking « Thème » closed the
 * submenu just opened. Escape, the left arrow or a click elsewhere still close it.
 */
@Directive({
  selector: '[cdkMenuTriggerFor][appOpenOnClick]',
  host: { '(click)': 'keepOpen()' },
})
export class OpenOnClick {
  private readonly trigger = inject(CdkMenuTrigger);

  protected keepOpen(): void {
    // After the CDK's own click handler, whatever the order of the two listeners.
    queueMicrotask(() => {
      if (!this.trigger.isOpen()) {
        this.trigger.open();
      }
    });
  }
}
