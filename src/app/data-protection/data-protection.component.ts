import { Component, inject } from '@angular/core';
import { LanguagesService } from '../languages.service';
import { pageSeo } from '../page-seo';

@Component({
    selector: 'app-data-protection',
    templateUrl: './data-protection.component.html',
    styleUrl: './data-protection.component.scss'
})
export class DataProtectionComponent {
  languagesService = inject(LanguagesService);

  constructor() {
    pageSeo({
      de: {
        title: 'Datenschutz | Doğan Çelik',
        description: 'Datenschutzerklärung zu dogan-celik.com: welche Daten beim Besuch der Seite und über das Kontaktformular verarbeitet werden.',
      },
      en: {
        title: 'Privacy Policy | Doğan Çelik',
        description: 'Privacy policy of dogan-celik.com: which data is processed when you visit the site and use the contact form.',
      },
    });
  }
}
