import { Component, afterNextRender, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../../translate/translate.module';

// Two drafts of this section side by side for Doğan's choice (03.12.2026): ?technik=b shows B, otherwise A. Drop the loser.
@Component({
  selector: 'app-technik',
  standalone: true,
  imports: [NgxTranslateModule, RouterLink],
  templateUrl: './technik.component.html',
  styleUrl: './technik.component.scss'
})
export class TechnikComponent {
  variant = signal<'a' | 'b'>('a');
  areas = ['Frontend', 'Backend', 'Data', 'Ops', 'Design', 'Project'];
  layers = ['Surface', 'Interface', 'Data', 'Ops'];

  constructor() {
    afterNextRender(() => {
      if (new URLSearchParams(location.search).get('technik') === 'b') this.variant.set('b');
    });
  }
}
