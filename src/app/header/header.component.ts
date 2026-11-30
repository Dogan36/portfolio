import { Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../translate/translate.module';
import { LanguagesService } from '../languages.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, NgxTranslateModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  languagesService = inject(LanguagesService);
  menuOpen = false;
  @ViewChild('menuButton') menuButton?: ElementRef<HTMLButtonElement>;

  toggleMenu() { this.menuOpen = !this.menuOpen; }
  closeMenu() { this.menuOpen = false; }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.menuOpen) {
      this.menuOpen = false;
      this.menuButton?.nativeElement.focus();
    }
  }

  skip() { document.getElementById('inhalt')?.focus(); }
}
