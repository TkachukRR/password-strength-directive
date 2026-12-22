import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('renders the password demo with its status bar', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('app-input-password input[type="password"]')).not.toBeNull();
    expect(root.querySelectorAll('.strength-meter__segment').length).toBe(3);
    expect(root.querySelector('pre')?.textContent).toContain('*appPasswordStatusbar="password"');
  });
});
