import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
// Side-effect import: registers the Mitosis-generated Lit custom elements.
import '@lit-mitosis-poc/ui/lit';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css',
  // Lets Angular templates use custom elements like <my-greeting>.
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class App {
  protected readonly title = signal('Lit + Mitosis POC');
}
