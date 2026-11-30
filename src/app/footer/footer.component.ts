import { Component } from '@angular/core';
import { NgxTranslateModule } from '../translate/translate.module';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [NgxTranslateModule, RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  year = new Date().getFullYear();

  constructor(public router: Router) { }

  scrollTo(section: string): void {
    document.getElementById(section)?.scrollIntoView();
  }
}
