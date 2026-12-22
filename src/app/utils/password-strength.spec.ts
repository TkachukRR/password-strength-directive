import { PasswordStrength } from '../enums/password-strength';
import { ratePassword } from './password-strength';

describe('ratePassword', () => {
  const cases: [string, PasswordStrength][] = [
    ['abcdefgh', PasswordStrength.easy],
    ['абвгдеєж', PasswordStrength.easy],
    ['zażółćgęśl', PasswordStrength.easy],
    ['12345678', PasswordStrength.easy],
    ['!@#$%^&*', PasswordStrength.easy],
    ['abcd1234', PasswordStrength.medium],
    ['Їжак2024', PasswordStrength.medium],
    ['hello world', PasswordStrength.medium],
    ['1234!@#$', PasswordStrength.medium],
    ['abc123!@', PasswordStrength.strong],
    ['Zażółć123!', PasswordStrength.strong],
    ['Їжак2024!!', PasswordStrength.strong],
    ['my "pass" 42', PasswordStrength.strong],
  ];

  cases.forEach(([password, expected]) => {
    it(`rates "${password}" as ${expected}`, () => {
      expect(ratePassword(password).strength).toBe(expected);
    });
  });

  it('says what is missing', () => {
    expect(ratePassword('')).toEqual({ strength: PasswordStrength.empty, hint: '' });
    expect(ratePassword('ab1!').hint).toBe('Too short: use at least 8 characters');
    expect(ratePassword('12345678').hint).toBe('Weak: add letters or symbols');
    expect(ratePassword('1234!@#$').hint).toBe('Medium: add letters');
    expect(ratePassword('Їжак2024').hint).toBe('Medium: add symbols');
    expect(ratePassword('Їжак2024!!').hint).toBe('Strong');
  });
});
