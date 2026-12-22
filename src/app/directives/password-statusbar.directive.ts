import {
  afterNextRender,
  computed,
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  inputBinding,
  OnInit,
  Renderer2,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { StrengthMeterComponent } from '../components/strength-meter/strength-meter.component';
import { ratePassword } from '../utils/password-strength';

let nextId = 0;

/**
 * Adds a strength meter after a password input.
 *
 * `*appPasswordStatusbar` follows what the user types. `*appPasswordStatusbar="control"`
 * also follows changes from code (`setValue`, `reset`), which fire no DOM event.
 */
@Directive({
  selector: '[appPasswordStatusbar]',
})
export class PasswordStatusbarDirective implements OnInit {
  readonly control = input<AbstractControl<string | null> | ''>('', {
    alias: 'appPasswordStatusbar',
  });

  private readonly viewContainer = inject(ViewContainerRef);
  private readonly templateRef = inject(TemplateRef);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);

  private readonly labelId = `password-strength-${nextId++}`;
  private readonly password = signal('');
  private readonly rating = computed(() => ratePassword(this.password()));
  private inputPassword: HTMLInputElement | null = null;

  constructor() {
    effect(onCleanup => {
      const control = this.control();
      if (!control) return;

      this.password.set(control.value ?? '');
      const changes = control.valueChanges.subscribe(value => this.password.set(value ?? ''));
      onCleanup(() => changes.unsubscribe());
    });

    // The input may already have a value, for example from its form control.
    afterNextRender(() => {
      if (this.inputPassword) this.password.set(this.inputPassword.value);
    });
  }

  ngOnInit(): void {
    const view = this.viewContainer.createEmbeddedView(this.templateRef);
    const inputPassword = this.findPasswordInput(view.rootNodes);
    if (!inputPassword) return;
    this.inputPassword = inputPassword;

    this.destroyRef.onDestroy(
      this.renderer.listen(inputPassword, 'input', () => this.password.set(inputPassword.value))
    );

    this.viewContainer.createComponent(StrengthMeterComponent, {
      bindings: [inputBinding('rating', this.rating), inputBinding('labelId', () => this.labelId)],
    });

    const describedBy = [inputPassword.getAttribute('aria-describedby'), this.labelId]
      .filter(Boolean)
      .join(' ');
    this.renderer.setAttribute(inputPassword, 'aria-describedby', describedBy);
  }

  private findPasswordInput(nodes: Node[]): HTMLInputElement | null {
    // Bindings have not run yet, so an input with a bound [type] ("show password") has no type here.
    const selector = 'input[type="password"], input:not([type])';
    for (const node of nodes) {
      if (node instanceof HTMLElement) {
        const found = node.matches(selector) ? node : node.querySelector(selector);
        if (found) return found as HTMLInputElement;
      }
    }
    return null;
  }
}
