import { PasswordStrength } from '../enums/password-strength';
import { ratePassword } from './password-strength';

describe('ratePassword', () => {
  const cases: [string, PasswordStrength][] = [
    ['correcthorse', PasswordStrength.easy],
    ['мояфіалка', PasswordStrength.easy],
    ['zażółćgęśl', PasswordStrength.easy],
    ['82640973', PasswordStrength.easy],
    ['blue4827', PasswordStrength.medium],
    ['Їжак2024', PasswordStrength.medium],
    ['hello world', PasswordStrength.medium],
    ['4827!@%&', PasswordStrength.medium],
    // All three groups, but shorter than 12 characters.
    ['Zażółć852!', PasswordStrength.medium],
    ['Їжак2024!!', PasswordStrength.medium],
    ['Zażółć gęślą 85', PasswordStrength.strong],
    ['Їжак у тумані 2024', PasswordStrength.strong],
    ['my "pass" 42', PasswordStrength.strong],
    // Repeats and sequences.
    ['aaaaaaaaaaA1!', PasswordStrength.easy],
    ['abc12345!', PasswordStrength.easy],
    ['87654321', PasswordStrength.easy],
    ['абвгдежз1!', PasswordStrength.easy],
    // Common words, also with lookalike characters.
    ['Password2024!', PasswordStrength.easy],
    ['P@ssw0rd!', PasswordStrength.easy],
    ['Пароль2024!', PasswordStrength.easy],
    ['1q2w3e4r5t', PasswordStrength.easy],
    // A common word inside a long password does not spoil it.
    ['dragon-lamp-river-58', PasswordStrength.strong],
  ];

  cases.forEach(([password, expected]) => {
    it(`rates "${password}" as ${expected}`, () => {
      expect(ratePassword(password).strength).toBe(expected);
    });
  });

  it('says what is missing', () => {
    expect(ratePassword('')).toEqual({ strength: PasswordStrength.empty, hint: '' });
    expect(ratePassword('ab1!').hint).toBe('Too short: use at least 8 characters');
    expect(ratePassword('82640973').hint).toBe('Weak: add letters or symbols');
    expect(ratePassword('4827!@%&').hint).toBe('Medium: add letters');
    expect(ratePassword('Їжак2024').hint).toBe('Medium: add symbols');
    expect(ratePassword('Їжак2024!!').hint).toBe('Medium: use at least 12 characters');
    expect(ratePassword('12345678').hint).toBe('Weak: avoid repeats and sequences like aaa or 123');
    expect(ratePassword('P@ssw0rd!').hint).toBe('Weak: "password" is one of the first guesses');
    expect(ratePassword('Їжак у тумані 2024').hint).toBe('Strong');
  });

  it('counts an emoji as one character', () => {
    expect(ratePassword('ab1🙂🙂c2').strength).toBe(PasswordStrength.short);
  });
});
