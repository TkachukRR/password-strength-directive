# ADR 0005: Rate length and predictability, not only character groups

- Status: accepted
- Date: 2026-12-22

## Context

The rating counted only character groups, so `abc12345!` and `P@ssw0rd!` were "Strong". These are among the first passwords an attacker tries.

A library such as zxcvbn estimates this well, but it brings large dictionaries, and this repository shows a small directive without extra dependencies.

## Decision

- Strong needs all three groups and at least 12 characters. With 8 to 11 characters the rating is medium.
- In a run of equal or neighbouring characters (`aaaa`, `1234`, `dcba`) only the first two count. If fewer than 8 characters are left, the password is weak.
- A short list of common words, also written with lookalikes (`@` for a, `0` for o), makes the password weak unless 8 other characters remain.
- Characters are counted by code points, so an emoji is one character.

## Consequences

- The hint says why a password is weak, not only which group is missing.
- The rules are a hint for the user. They do not replace a check against leaked passwords on the server.
