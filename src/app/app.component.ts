import { Component } from '@angular/core';
import { InputPasswordComponent } from './components/input-password/input-password.component';

@Component({
  selector: 'app-root',
  imports: [InputPasswordComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly usage = `<input
  type="password"
  [formControl]="password"
  *appPasswordStatusbar="password"
/>`;
}
