import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PasswordStatusbarDirective } from './password-statusbar.directive';

@Component({
  imports: [PasswordStatusbarDirective],
  template: `
    <label>First <input id="first" type="password" *appPasswordStatusbar /></label>
    <label>Second <input id="second" type="password" *appPasswordStatusbar /></label>
  `,
})
class TwoInputsHostComponent {}

describe('PasswordStatusbarDirective with several inputs on one page', () => {
  let fixture: ComponentFixture<TwoInputsHostComponent>;
  let root: HTMLElement;

  const type = (id: string, value: string) => {
    const input = root.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const itemsOf = (id: string) =>
    Array.from(
      root.querySelector(`#${id}`)!.parentElement!.querySelectorAll('.strength-meter__segment')
    );

  const isFilled = (item: Element) => item.classList.contains('strength-meter__segment--filled');

  beforeEach(() => {
    fixture = TestBed.configureTestingModule({
      imports: [TwoInputsHostComponent],
    }).createComponent(TwoInputsHostComponent);
    fixture.detectChanges();
    root = fixture.nativeElement;
  });

  it('adds a separate status bar next to each input', () => {
    expect(root.querySelectorAll('.strength-meter__bar').length).toBe(2);
    expect(itemsOf('first').length).toBe(3);
    expect(itemsOf('second').length).toBe(3);
  });

  it('updates only the bar of the input the user types in', () => {
    type('second', 'abc');

    expect(itemsOf('second').every(isFilled)).toBe(true);
    expect(itemsOf('first').some(isFilled)).toBe(false);
  });

  it('gives every input its own label id', () => {
    const first = root.querySelector('#first')!.getAttribute('aria-describedby');
    const second = root.querySelector('#second')!.getAttribute('aria-describedby');
    expect(first).toMatch(/^password-strength-\d+$/);
    expect(second).toMatch(/^password-strength-\d+$/);
    expect(first).not.toBe(second);
  });
});

@Component({
  imports: [PasswordStatusbarDirective],
  template: `<input type="password" aria-describedby="hint" *appPasswordStatusbar /><span id="hint"
      >Hint</span
    >`,
})
class DescribedHostComponent {}

describe('PasswordStatusbarDirective with an existing aria-describedby', () => {
  it('keeps the existing description and adds its own label', () => {
    const fixture = TestBed.createComponent(DescribedHostComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-describedby')).toMatch(/^hint password-strength-\d+$/);
  });
});
