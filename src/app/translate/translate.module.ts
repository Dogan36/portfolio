import { NgModule } from '@angular/core';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { Observable, from, of } from 'rxjs';
import de from '../../assets/i18n/de.json';

// Translations are bundled instead of fetched, so the build-time prerender has every text without a server.
// German is the start language and part of the main bundle; English is a separate chunk that loads on the first switch.
export class StaticTranslateLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<Record<string, string>> {
    return lang === 'en' ? from(import('../../assets/i18n/en.json').then((m) => m.default)) : of(de);
  }
}

@NgModule({
  exports: [TranslateModule],
})
export class NgxTranslateModule { }
