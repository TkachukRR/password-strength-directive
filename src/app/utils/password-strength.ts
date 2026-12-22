import { PasswordStrength } from '../enums/password-strength';

export interface PasswordRating {
  strength: PasswordStrength;
  /** The strength in words and what to add; empty for an empty password. */
  hint: string;
}

const MIN_LENGTH = 8;

const GROUPS: { name: string; pattern: RegExp }[] = [
  { name: 'letters', pattern: /\p{L}/u },
  { name: 'digits', pattern: /\p{N}/u },
  { name: 'symbols', pattern: /[^\p{L}\p{N}]/u },
];

/**
 * Rates a password by how many character groups it uses:
 * letters of any alphabet, digits, and everything else (symbols, spaces).
 */
export function ratePassword(password: string): PasswordRating {
  if (!password) return { strength: PasswordStrength.empty, hint: '' };
  if (password.length < MIN_LENGTH) {
    return {
      strength: PasswordStrength.short,
      hint: `Too short: use at least ${MIN_LENGTH} characters`,
    };
  }

  const missing = GROUPS.filter(group => !group.pattern.test(password)).map(group => group.name);
  switch (missing.length) {
    case 0:
      return { strength: PasswordStrength.strong, hint: 'Strong' };
    case 1:
      return { strength: PasswordStrength.medium, hint: `Medium: add ${missing[0]}` };
    default:
      return { strength: PasswordStrength.easy, hint: `Weak: add ${missing.join(' or ')}` };
  }
}
