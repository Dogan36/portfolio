import { Injectable, Pipe, PipeTransform, inject, signal } from '@angular/core';
import de from '../../assets/i18n/de.json';

type Texts = Record<string, string>;

// A small replacement for ngx-translate: same keys and JSON files, no library, no RxJS.
// German is the start language and part of the main bundle (so the prerender and the first paint have every text);
// English is a separate chunk that loads on the first switch.
@Injectable({ providedIn: 'root' })
export class I18n {
  readonly texts = signal<Texts>(de);
  private english?: Texts;

  async use(lang: 'de' | 'en'): Promise<void> {
    if (lang === 'de') {
      this.texts.set(de);
      return;
    }
    this.english ??= (await import('../../assets/i18n/en.json')).default;
    this.texts.set(this.english);
  }
}

// Reads the signal, so every text updates on its own when the language changes.
@Pipe({ name: 'translate', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly texts = inject(I18n).texts;

  transform(key: string): string {
    return this.texts()[key] ?? key;
  }
}
