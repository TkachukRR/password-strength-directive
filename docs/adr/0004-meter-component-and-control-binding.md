# ADR 0004: A meter component, and an optional form control binding

- Status: accepted
- Date: 2026-12-22

## Context

The directive built the bar with `Renderer2`, but the styles of the bar were in the demo component. In any other component the bar had no height and no colours, so the directive was not reusable. It also moved the input into a wrapper `span` and left the wrapper in the page when the input was removed.

The bar listened only to the `input` event. `FormControl.setValue()` and `reset()` write to the element without an event, so after a form reset the bar kept showing the old password.

## Decision

- The directive creates `StrengthMeterComponent` after the input with `ViewContainerRef.createComponent`. The component owns the template and the styles; Angular removes it together with the input.
- `*appPasswordStatusbar="control"` binds a form control: the meter shows its value and follows `valueChanges`. Without a control the directive still works with any password input and follows typing.
- The demo label no longer contains the input: the text of the live region inside the label became a part of the field name ("Password: Strong").

## Consequences

- The directive works in any component without extra CSS.
- `setValue(..., { emitEvent: false })` is not visible to the meter, because the control does not report it.
