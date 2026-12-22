import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PasswordStatusbarDirective } from './password-statusbar.directive';

@Component({
  imports: [PasswordStatusbarDirective],
  template: `<input id="password" type="password" *appPasswordStatusbar />`,
})
class HostComponent {}

describe('PasswordStatusbarDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let input: HTMLInputElement;

  function type(value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function itemClasses(): string[] {
    const items = Array.from(
      fixture.nativeElement.querySelectorAll('.statusbar__item')
    ) as HTMLElement[];
    return items.map(item => item.className.replace(/^statusbar__item\b(?!--)/, '').trim());
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input[type="password"]');
  });

  it('adds a three-segment status bar right after the input', () => {
    const meter = input.nextElementSibling as HTMLElement;
    expect(meter.tagName).toBe('APP-STRENGTH-METER');
    expect(meter.querySelectorAll('.statusbar > .statusbar__item').length).toBe(3);
    expect(itemClasses()).toEqual(['', '', '']);
  });

  it('marks all segments as short for fewer than 8 characters', () => {
    type('ab1!');
    expect(itemClasses()).toEqual([
      'statusbar__item--short',
      'statusbar__item--short',
      'statusbar__item--short',
    ]);
  });

  it('shows easy, medium and strong passwords with 1, 2 and 3 coloured segments', () => {
    type('bluelamp');
    expect(itemClasses()).toEqual(['statusbar__item--easy', '', '']);

    type('blue4827');
    expect(itemClasses()).toEqual(['statusbar__item--medium', 'statusbar__item--medium', '']);

    type('blue-4827-lamp');
    expect(itemClasses()).toEqual([
      'statusbar__item--strong',
      'statusbar__item--strong',
      'statusbar__item--strong',
    ]);
  });

  it('resets all segments when the input is cleared', () => {
    type('blue-4827-lamp');
    type('');
    expect(itemClasses()).toEqual(['', '', '']);
  });

  it('describes the strength in text through a polite live region linked to the input', () => {
    const label = fixture.nativeElement.querySelector('.statusbar__label') as HTMLElement;
    expect(label.getAttribute('aria-live')).toBe('polite');
    expect(input.getAttribute('aria-describedby')).toBe(label.id);
    expect(label.textContent).toBe('');

    type('ab1!');
    expect(label.textContent).toBe('Too short: use at least 8 characters');
    type('bluelamp');
    expect(label.textContent).toBe('Weak: add digits or symbols');
    type('82640973');
    expect(label.textContent).toBe('Weak: add letters or symbols');
    type('blue4827');
    expect(label.textContent).toBe('Medium: add symbols');
    type('blue-4827-lamp');
    expect(label.textContent).toBe('Strong');
    type('');
    expect(label.textContent).toBe('');
  });
});

@Component({
  imports: [PasswordStatusbarDirective, ReactiveFormsModule],
  template: `
    @if (visible()) {
      <input type="password" [formControl]="control()" *appPasswordStatusbar="control()" />
    }
  `,
})
class FormHostComponent {
  control = signal(new FormControl('bluelamp'));
  visible = signal(true);
}

describe('PasswordStatusbarDirective with a form control', () => {
  const setup = () => {
    const fixture = TestBed.createComponent(FormHostComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const label = () => {
      fixture.detectChanges();
      return root.querySelector('.statusbar__label')?.textContent;
    };
    return { host: fixture.componentInstance, root, label };
  };

  it('shows the initial value and follows setValue and reset', () => {
    const { host, label } = setup();
    expect(label()).toBe('Weak: add digits or symbols');
    host.control().setValue('blue4827');
    expect(label()).toBe('Medium: add symbols');
    host.control().reset();
    expect(label()).toBe('');
  });

  it('switches to another control and stops following the old one', () => {
    const { host, label } = setup();
    const old = host.control();
    host.control.set(new FormControl('ab'));
    expect(label()).toBe('Too short: use at least 8 characters');
    old.setValue('blue4827');
    expect(label()).toBe('Too short: use at least 8 characters');
  });

  it('removes the bar together with the input', () => {
    const { host, root, label } = setup();
    host.visible.set(false);
    expect(label()).toBeUndefined();
    expect(root.querySelector('app-strength-meter, input')).toBeNull();
  });
});

@Component({
  imports: [PasswordStatusbarDirective, ReactiveFormsModule],
  template: `<div><input type="password" [formControl]="control" *appPasswordStatusbar /></div>
    <input type="text" *appPasswordStatusbar />`,
})
class PrefilledHostComponent {
  control = new FormControl('blue4827');
}

describe('PasswordStatusbarDirective without a bound control', () => {
  it('rates a value that is already in the input and skips other input types', () => {
    const fixture = TestBed.createComponent(PrefilledHostComponent);
    fixture.detectChanges();
    fixture.detectChanges();
    const labels = fixture.nativeElement.querySelectorAll('.statusbar__label');
    expect(labels.length).toBe(1);
    expect(labels[0].textContent).toBe('Medium: add symbols');
  });
});
