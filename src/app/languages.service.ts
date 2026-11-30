import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class LanguagesService {
  currentLanguage: 'en' | 'de' = 'de';

  constructor(private translate: TranslateService, @Inject(DOCUMENT) private document: Document) {
    this.setLanguage(this.currentLanguage);
  }

  changeSiteLanguage(): void {
    this.setLanguage(this.currentLanguage === 'en' ? 'de' : 'en');
  }

  private setLanguage(language: 'en' | 'de'): void {
    this.currentLanguage = language;
    this.translate.use(language);
    this.document.documentElement.lang = language;
  }
}
