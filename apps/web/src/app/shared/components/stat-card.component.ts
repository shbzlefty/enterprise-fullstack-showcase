import { Component, Input } from '@angular/core';

/** Reusable presentational card used by feature pages. */
@Component({
  selector: 'app-stat-card',
  standalone: true,
  template: `
    <section class="card">
      <p class="muted">{{ label }}</p>
      <strong class="value">{{ value }}</strong>
      @if (hint) { <p class="muted">{{ hint }}</p> }
    </section>
  `,
  styles: [`.value { font-size: 2rem; line-height: 1; } p { margin: 0.35rem 0; }`],
})
export class StatCardComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) value: string | number = '';
  @Input() hint = '';
}
