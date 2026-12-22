import { PasswordStrength } from '../enums/password-strength';

export interface PasswordRating {
  strength: PasswordStrength;
  /** The strength in words and what to add; empty for an empty password. */
  hint: string;
}

const MIN_LENGTH = 8;
const STRONG_LENGTH = 12;

const GROUPS: { name: string; pattern: RegExp }[] = [
  { name: 'letters', pattern: /\p{L}/u },
  { name: 'digits', pattern: /\p{N}/u },
  { name: 'symbols', pattern: /[^\p{L}\p{N}]/u },
];

/** A short sample of the words that open most lists of leaked passwords, not a dictionary. */
const COMMON_WORDS = [
  'password',
  'passwort',
  'пароль',
  'haslo',
  'hasło',
  'qwerty',
  'qwertz',
  'йцукен',
  'asdfgh',
  'zxcvbn',
  '1q2w3e',
  'admin',
  'welcome',
  'letmein',
  'iloveyou',
  'monkey',
  'dragon',
  'football',
  'sunshine',
  'princess',
];

const LOOKALIKES: Record<string, string> = {
  '@': 'a',
  '4': 'a',
  '3': 'e',
  '1': 'i',
  '0': 'o',
  $: 's',
  '5': 's',
  '7': 't',
};

/**
 * Rates a password by its length and by how many character groups it uses: letters of any
 * alphabet, digits, and everything else (symbols, spaces). Repeats, sequences and common words
 * add almost nothing, so a password that is short without them is weak.
 */
export function ratePassword(password: string): PasswordRating {
  const characters = [...password];
  if (!characters.length) return { strength: PasswordStrength.empty, hint: '' };
  if (characters.length < MIN_LENGTH) {
    return {
      strength: PasswordStrength.short,
      hint: `Too short: use at least ${MIN_LENGTH} characters`,
    };
  }

  const unpredictable = countUnpredictable(characters);
  if (unpredictable < MIN_LENGTH) {
    return weak('avoid repeats and sequences like aaa or 123');
  }
  const word = findCommonWord(password);
  if (word && unpredictable - word.length < MIN_LENGTH) {
    return weak(`"${word}" is one of the first guesses`);
  }

  const missing = GROUPS.filter(group => !group.pattern.test(password)).map(group => group.name);
  if (missing.length > 1) return weak(`add ${missing.join(' or ')}`);
  if (missing.length) return medium(`add ${missing[0]}`);
  if (characters.length < STRONG_LENGTH) {
    return medium(`use at least ${STRONG_LENGTH} characters`);
  }
  return { strength: PasswordStrength.strong, hint: 'Strong' };
}

const weak = (advice: string): PasswordRating => ({
  strength: PasswordStrength.easy,
  hint: `Weak: ${advice}`,
});

const medium = (advice: string): PasswordRating => ({
  strength: PasswordStrength.medium,
  hint: `Medium: ${advice}`,
});

/** Counts the characters, but only the first two of every run like "aaaa", "1234" or "dcba". */
function countUnpredictable(characters: string[]): number {
  const codes = characters.map(character => character.toLowerCase().codePointAt(0)!);
  const steps = codes.slice(1).map((code, index) => code - codes[index]);
  const continued = steps.filter(
    (step, index) => index > 0 && Math.abs(step) <= 1 && step === steps[index - 1]
  );
  return characters.length - continued.length;
}

/** Finds a common word, also when it is written like "P@ssw0rd". */
function findCommonWord(password: string): string | undefined {
  const plain = password.toLowerCase();
  const decoded = [...plain].map(character => LOOKALIKES[character] ?? character).join('');
  return COMMON_WORDS.find(word => plain.includes(word) || decoded.includes(word));
}
