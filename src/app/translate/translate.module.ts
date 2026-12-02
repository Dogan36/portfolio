import { NgModule } from '@angular/core';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import de from '../../assets/i18n/de.json';
import en from '../../assets/i18n/en.json';

// Translations are bundled instead of fetched, so the build-time prerender has every text without a server.
export class StaticTranslateLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<Record<string, string>> {
    return of(lang === 'en' ? en : de);
  }
}

@NgModule({
  exports: [TranslateModule],
})
export class NgxTranslateModule { }
