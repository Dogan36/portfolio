import { Component, inject } from '@angular/core';
import { NgxTranslateModule } from '../../translate/translate.module';
import { NgClass } from '@angular/common';
import { LanguagesService } from '../../languages.service';

@Component({
  selector: 'app-starting-page',
  standalone: true,
  imports: [NgxTranslateModule, NgClass],
  templateUrl: './starting-page.component.html',
  styleUrl: './starting-page.component.scss'
})
export class StartingPageComponent {
  languagesService = inject(LanguagesService);

  scrollTo(section: string): void {
    document.getElementById(section)?.scrollIntoView();
  }
}
