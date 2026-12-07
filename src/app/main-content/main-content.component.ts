import { Component, effect, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { I18n } from '../translate/i18n';
import { HeroComponent } from './hero/hero.component';
import { ProjekteComponent } from './projekte/projekte.component';
import { WerdegangComponent } from './werdegang/werdegang.component';
import { ContactComponent } from './contact/contact.component';
import { TechnikComponent } from './technik/technik.component';

@Component({
  selector: 'app-main-content',
  imports: [HeroComponent, WerdegangComponent, TechnikComponent, ProjekteComponent, ContactComponent],
  standalone: true,
  templateUrl: './main-content.component.html',
  styleUrl: './main-content.component.scss'
})
export class MainContentComponent {
  constructor(title: Title, meta: Meta) {
    const texts = inject(I18n).texts;
    effect(() => {
      const t = texts();
      title.setTitle(t['Seo.Title']);
      meta.updateTag({ name: 'description', content: t['Seo.Description'] });
    });
  }
}
