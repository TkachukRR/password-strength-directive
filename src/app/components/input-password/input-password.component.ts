import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PasswordStatusbarDirective } from '../../directives/password-statusbar.directive';

@Component({
  selector: 'app-input-password',
  imports: [ReactiveFormsModule, PasswordStatusbarDirective],
  templateUrl: './input-password.component.html',
  styleUrl: './input-password.component.scss',
})
export class InputPasswordComponent {
  readonly inputPassword = new FormControl('', { nonNullable: true });
  readonly visible = signal(false);
  readonly examples = ['12345678', 'P@ssw0rd!', 'blue4827', 'Їжак у тумані 2024'];

  /** Sets the control from code, so the bar must follow it without an input event. */
  onExample(password: string): void {
    this.inputPassword.setValue(password);
    this.visible.set(true);
  }

  onClear(): void {
    this.inputPassword.reset();
    this.visible.set(false);
  }
}
