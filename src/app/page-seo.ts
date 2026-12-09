import { effect, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { LanguagesService } from './languages.service';

export interface PageSeo {
  title: string;
  description: string;
}

/**
 * Title and meta description of a page in the active language (German in the prerendered HTML). Call it in the
 * constructor of a page component. The start page sets its own from Seo.Title / Seo.Description (main-content), every time
 * it is opened, so returning from a subpage restores them.
 */
export function pageSeo(texts: Record<'de' | 'en', PageSeo>): void {
  const title = inject(Title);
  const meta = inject(Meta);
  const language = inject(LanguagesService).currentLanguage;
  effect(() => {
    const seo = texts[language()];
    title.setTitle(seo.title);
    meta.updateTag({ name: 'description', content: seo.description });
  });
}
