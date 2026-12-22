import { TestBed } from '@angular/core/testing';
import { InputPasswordComponent } from './input-password.component';

describe('InputPasswordComponent', () => {
  function setup() {
    const fixture = TestBed.createComponent(InputPasswordComponent);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#password');
    const type = (value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const coloured = () =>
      Array.from(fixture.nativeElement.querySelectorAll('.statusbar__item')).filter(item =>
        (item as Element).className.includes('--')
      ).length;
    return { fixture, input, type, coloured };
  }

  it('keeps the password input bound to the form control', () => {
    const { fixture, type } = setup();
    type('Їжак2024!');
    expect(fixture.componentInstance.inputPassword.value).toBe('Їжак2024!');
  });

  it('keeps the input linked to its label', () => {
    const { fixture, input } = setup();
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
    expect(label.htmlFor).toBe(input.id);
  });

  it.each([
    ['zażółćgęśl', 1],
    ['Їжак2024', 2],
    ['фіалка у лісі 42', 3],
    ['Zażółć gęślą 85', 3],
  ])('colours %s with %i segment(s) when letters are not Latin', (password, segments) => {
    const { type, coloured } = setup();
    type(password);
    expect(coloured()).toBe(segments);
  });

  it('rates the examples, shows them and clears the field', () => {
    const { fixture, input } = setup();
    const root: HTMLElement = fixture.nativeElement;
    const click = (text: string) => {
      [...root.querySelectorAll('button')].find(b => b.textContent?.trim() === text)!.click();
      fixture.detectChanges();
      return root.querySelector('.statusbar__label')?.textContent;
    };

    expect(click('P@ssw0rd!')).toContain('Weak');
    expect(input.type).toBe('text');
    expect(input.value).toBe('P@ssw0rd!');
    expect(click('Їжак у тумані 2024')).toBe('Strong');

    expect(click('Clear')).toBe('');
    expect(input.type).toBe('password');
    click('Show password');
    expect(input.type).toBe('text');
  });
});
