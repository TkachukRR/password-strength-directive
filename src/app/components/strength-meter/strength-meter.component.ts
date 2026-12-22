import { Component, computed, input } from '@angular/core';
import { PasswordStrength } from '../../enums/password-strength';
import { PasswordRating } from '../../utils/password-strength';

const FILLED_SEGMENTS: Record<PasswordStrength, number> = {
  [PasswordStrength.empty]: 0,
  [PasswordStrength.short]: 3,
  [PasswordStrength.weak]: 1,
  [PasswordStrength.medium]: 2,
  [PasswordStrength.strong]: 3,
};

/** The bar and the text under a password input; created by `*appPasswordStatusbar`. */
@Component({
  selector: 'app-strength-meter',
  templateUrl: './strength-meter.component.html',
  styleUrl: './strength-meter.component.scss',
})
export class StrengthMeterComponent {
  readonly rating = input.required<PasswordRating>();
  readonly labelId = input.required<string>();

  protected readonly segments = [1, 2, 3];
  protected readonly filledSegments = computed(() => FILLED_SEGMENTS[this.rating().strength]);
}
