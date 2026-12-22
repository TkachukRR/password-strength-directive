# Password Strength Directive

`*appPasswordStatusbar` is a custom structural directive for Angular 22. It adds a three-segment strength bar under a password input and updates it as the user types.

![Password strength demo](docs/preview.png)

**Live demo:** https://tkachukrr.github.io/password-strength-directive/

## Features

- **Drop-in structural directive.** Put `*appPasswordStatusbar` on any password input. The directive adds the status bar after it, with its own styles, and removes it together with the input.
- **Live strength check.** The bar follows typing. With `*appPasswordStatusbar="control"` it also follows `setValue` and `reset` of the form control.
- **Strength in words.** A text under the bar says what the bar shows and what to add ("Too short: use at least 8 characters", "Weak: add digits or symbols", "Medium: add symbols", "Strong"); it names the reason for the rating. It is a polite `aria-live` region linked to the input with `aria-describedby`, so screen readers announce it and the strength does not depend on colour alone.
- **Strength rules:**

  | Input | Status bar |
  |---|---|
  | Empty | All segments grey |
  | Shorter than 8 characters | All segments red |
  | Fewer than 8 characters left after repeats and sequences (`aaa`, `123`) or a common word (`P@ssw0rd!`) | 1 segment red (easy) |
  | Only letters, only digits or only symbols | 1 segment red (easy) |
  | Any two of letters, digits, symbols | 2 segments amber (medium) |
  | Letters + digits + symbols, 8 to 11 characters | 2 segments amber (medium) |
  | Letters + digits + symbols, 12 characters or more | All 3 segments green (strong) |

  This is a hint for the user, not a security check: the list of common words is a short sample, and a server should still check passwords against leaked ones ([ADR 0005](docs/adr/0005-length-and-predictability.md)).

- **Letters of any alphabet** count as letters (Latin, Ukrainian, Polish and others), and spaces count as symbols.
- **Works with "show password".** The input may have a bound `[type]`.
- **Signals.** The password is a signal and the rating is `computed`; the directive passes it to a small meter component with `inputBinding`.
- **Zoneless.** The app runs without zone.js, with OnPush change detection (the Angular 22 default).
- **Several inputs on one page.** Each input gets its own status bar, and typing updates only that bar.

## Problems and solutions

The directive was written in November 2023 on Angular 17. These problems were found and fixed later:

| Problem | Solution |
|---|---|
| Passwords like `Zażółć123!` or `Їжак2024!!` stayed grey (`unregistered`): the patterns listed only `a-zA-Z` and `а-яА-Я`, so Polish letters and Ukrainian і, ї, є, ґ were not letters, and spaces were not symbols. | One pure function counts three groups with Unicode classes: letters `\p{L}`, digits `\p{N}`, everything else; 14 test cases with Latin, Ukrainian and Polish passwords ([ADR 0001](docs/adr/0001-unicode-character-groups.md)). |
| With two inputs on one page both directives listened to the first one: the input was looked up in the whole document with `selectRootElement`. | The directive takes the input from its own embedded view; a test with two inputs fails on the old code ([ADR 0002](docs/adr/0002-input-from-own-view.md)). |
| Angular 17 with zone.js and Karma, no linter, no CI. | Angular 22, zoneless, Vitest, ESLint, Prettier, commitlint, gitleaks and the production build in CI. |
| The strength was shown only by colour, and the yellow segments had 1.07:1 contrast on white. | A text under the bar in a polite `aria-live` region, linked with `aria-describedby`; amber segments (3.64:1) ([ADR 0003](docs/adr/0003-strength-in-words.md)). |
| Lighthouse accessibility 0.95 and SEO 0.90: no `main` landmark, no meta description. | Both added: accessibility, SEO, performance and best practices all 1.00; pa11y WCAG 2.2 AA passes with an empty and a typed password. |
| The bar had styles only inside the demo component, and it ignored `setValue` and `reset` of the form control. | A meter component with its own styles and an optional control binding ([ADR 0004](docs/adr/0004-meter-component-and-control-binding.md)). |
| The hint for `12345678` was "add digits or symbols". | The hint names only the missing groups. |
| `abc12345!` and `P@ssw0rd!` were "Strong": only the character groups counted. | Strong needs 12 characters; repeats, sequences and common words do not count ([ADR 0005](docs/adr/0005-length-and-predictability.md)). |
| The demo was one bare input on an empty page. | A page with a "Show password" button, example passwords, a usage snippet and a phone layout; transitions turn off with `prefers-reduced-motion`. |
| Coverage counted only the files the tests imported, with an 80% gate. | Coverage over every file in `src/app`, 45 tests, 99% statements, 90% gate in CI. |

## Usage

```html
<!-- follows typing -->
<label for="password">Password</label>
<input id="password" type="password" *appPasswordStatusbar>

<!-- also follows setValue() and reset() -->
<input id="password" type="password" [formControl]="password" *appPasswordStatusbar="password">
```

## Tech stack

| Library | Version |
|---|---|
| [Angular](https://angular.dev) (standalone, zoneless, Reactive Forms) | 22.3 |
| [TypeScript](https://www.typescriptlang.org) | 6.0 |
| [Vitest](https://vitest.dev) (unit tests through `ng test`, jsdom) | 5.1 |
| ESLint (flat config, angular-eslint) + Prettier | 10 / 3 |
| Lighthouse CI + pa11y-ci (WCAG 2.2 AA) | |

## Getting started

Node version is in `.nvmrc`.

```bash
npm ci
npm start              # ng serve --open, runs on http://localhost:4200/
npm run build          # build into dist/
npm test               # unit tests (Vitest), watch mode
npm test -- --watch=false --coverage
npm run lint           # ESLint
npm run format:check   # Prettier
npm run audit:lighthouse   # Lighthouse CI on the production build
npm run audit:a11y         # pa11y; serve the build on :8080 first
```

## Quality checks

- **CI** (`.github/workflows/ci.yml`) runs on every PR and push to `master`: gitleaks secret scan, commitlint, ESLint, Prettier, Vitest with a coverage gate over every file in `src/app` (90% statements, functions and lines, 85% branches), and the production build.
- **Quality audits** (`.github/workflows/quality.yml`) run on PRs: Lighthouse (3 runs; accessibility and best practices at least 0.9) and pa11y (WCAG 2.2 AA with axe and HTML_CodeSniffer, empty and typed password).
- **Git hooks** (husky): lint-staged formats and lints staged files on commit; commitlint checks the commit message (Conventional Commits).
- **Dependabot** opens grouped monthly updates for npm packages and GitHub Actions.
- **Independent reviews** by Kilo Code and GitHub Copilot: `scripts/agents/agent-audit.sh <kilo|copilot> <pr-number|master>`, see [scripts/agents/README.md](scripts/agents/README.md). Rules for coding agents are in [AGENTS.md](AGENTS.md).
- **Deploy** (`.github/workflows/deploy.yml`): every push to `master` publishes the demo to GitHub Pages.

## Project structure

```
src/app/
├── directives/password-statusbar.directive.ts      # the directive
├── directives/*.spec.ts                           # directive tests
├── components/strength-meter/                      # the bar and the text
├── components/input-password/                      # demo component (+ tests)
├── utils/password-strength.ts                      # strength rules (+ unit tests)
└── enums/                                          # PasswordStrength
```

## Architecture decisions

- [0001 Count Unicode character groups](docs/adr/0001-unicode-character-groups.md)
- [0002 Take the input from the directive's own view](docs/adr/0002-input-from-own-view.md)
- [0003 Show the strength in words, not only in colour](docs/adr/0003-strength-in-words.md)
- [0004 A meter component, and an optional form control binding](docs/adr/0004-meter-component-and-control-binding.md)
- [0005 Rate length and predictability, not only character groups](docs/adr/0005-length-and-predictability.md)

## License

[MIT](LICENSE)
