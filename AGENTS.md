# AGENTS.md: rules for coding agents

Rules for every coding agent (Claude Code, Kilo Code, GitHub Copilot) in this repository. Adapted from `TkachukRR/project-template`.

## 1. Project

A portfolio demo of one Angular structural directive, `*appPasswordStatusbar`, that adds a three-segment strength bar under a password input. Live demo: https://tkachukrr.github.io/password-strength-directive/ (GitHub Pages, deployed from `master`).

- Angular 22, TypeScript strict, standalone components, zoneless change detection, OnPush (the Angular 22 default), `inject()`.
- Unit tests: Vitest through `ng test` (`@angular/build:unit-test`, jsdom).
- Node version: `.nvmrc`. Install with `npm ci`.

## 2. Scope

Keep it a small, focused demo. No routing, SSR, i18n or new runtime dependencies unless the owner asks.

## 3. Workflow

1. Work on your own branch (`claude/<topic>`, `kilo/<topic>`, `copilot/<topic>`) and open a PR to `master`. The owner reviews and merges.
2. Commits and PR text are in English and follow Conventional Commits (`feat:`, `fix:`, `docs:`, `build:`, `ci:`, `test:`, `refactor:`, `chore:`); commitlint checks them in CI and in the `commit-msg` hook.
3. Do not add, remove or update a dependency without the owner's approval.
4. Never invent facts in the README; describe only what the code does.

## 4. Coding principles

- Standalone components and directives, `inject()` instead of constructor injection, no `NgModule`, no zone.js.
- Templates in `.html`, styles in `.scss` (ESLint enforces it).
- DOM work in the directive goes through `Renderer2`. The bar itself is a component (`StrengthMeterComponent`).
- Prefer the simplest solution; no abstractions "for the future".

## 5. Checks (run for every code change)

`npm run lint` · `npm run format:check` · `npm test -- --watch=false` · `npm run build`

- Add or update tests for changed behavior. Strength rules have table tests in `src/app/utils/password-strength.spec.ts`; keep the Unicode cases (Ukrainian, Polish).
- Coverage covers every file in `src/app`; the gate is 90% statements, functions and lines, 85% branches.
- Accessibility: the strength must stay readable without colour (the text label), and `npm run audit:a11y` (pa11y) must pass.
- Never skip or weaken a test or a CI check to make it pass.
- Update the README when usage, rules, versions or commands change.

## 6. Security

Never commit secrets, tokens or `.env` files. CI runs gitleaks on every push and PR.

## 7. Agent roles and independent review

- **Claude Code** is the primary agent: plans, implements and opens PRs.
- **Kilo Code and GitHub Copilot** (free plans) are read-only reviewers by default. Run them with `scripts/agents/agent-audit.sh <kilo|copilot> <pr-number|master>` on the owner's machine; see [scripts/agents/README.md](scripts/agents/README.md). Reports stay in `.local/reports/`.
- The author of a change does not review it. Reviewers report findings; they do not implement them unless asked.
- Free models report false positives: every finding is checked before it is acted on.
