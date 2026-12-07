import { Injectable, inject, signal, DOCUMENT } from '@angular/core';

import { I18n } from './translate/i18n';

@Injectable({
  providedIn: 'root'
})
export class LanguagesService {
  currentLanguage = signal<'en' | 'de'>('de');
  private i18n = inject(I18n);
  private document = inject(DOCUMENT);

  changeSiteLanguage(): void {
    this.setLanguage(this.currentLanguage() === 'en' ? 'de' : 'en');
  }

  private setLanguage(language: 'en' | 'de'): void {
    this.currentLanguage.set(language);
    this.document.documentElement.lang = language;
    void this.i18n.use(language);
  }
}
