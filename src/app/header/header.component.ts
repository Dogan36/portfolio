import { Component, ElementRef, HostListener, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../translate/i18n';
import { LanguagesService } from '../languages.service';

@Component({
    selector: 'app-header',
    imports: [RouterLink, TranslatePipe],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss'
})
export class HeaderComponent {
  languagesService = inject(LanguagesService);
  menuOpen = signal(false);
  @ViewChild('menuButton') menuButton?: ElementRef<HTMLButtonElement>;

  toggleMenu() { this.menuOpen.update((open) => !open); }
  closeMenu() { this.menuOpen.set(false); }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      this.menuButton?.nativeElement.focus();
    }
  }

  skip() { document.getElementById('inhalt')?.focus(); }
}
