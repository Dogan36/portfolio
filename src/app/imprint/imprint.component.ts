import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../translate/i18n';
import { pageSeo } from '../page-seo';

@Component({
    selector: 'app-imprint',
    imports: [TranslatePipe, RouterLink],
    templateUrl: './imprint.component.html',
    styleUrl: './imprint.component.scss'
})
export class ImprintComponent {
  constructor() {
    pageSeo({
      de: { title: 'Impressum | Doğan Çelik', description: 'Impressum von Doğan Çelik, München: Anschrift und Kontakt.' },
      en: { title: 'Imprint | Doğan Çelik', description: 'Imprint of Doğan Çelik, Munich: address and contact.' },
    });
  }
}
