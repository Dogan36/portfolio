import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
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
  constructor(translate: TranslateService, title: Title, meta: Meta) {
    translate.stream(['Seo.Title', 'Seo.Description'])
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(t => {
        title.setTitle(t['Seo.Title']);
        meta.updateTag({ name: 'description', content: t['Seo.Description'] });
      });
  }
}
