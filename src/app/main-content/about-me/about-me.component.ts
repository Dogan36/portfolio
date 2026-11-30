import { Component, HostListener } from '@angular/core';
import { NgxTranslateModule } from '../../translate/translate.module';
import AOS from 'aos';

@Component({
  selector: 'app-about-me',
  standalone: true,
  imports: [NgxTranslateModule],
  templateUrl: './about-me.component.html',
  styleUrl: './about-me.component.scss'
})
export class AboutMeComponent {
  scrollRef = 0;

  ngAfterViewInit() {
    AOS.init({
      disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    this.handleScrollEvent();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.handleScrollEvent();
  }

  private handleScrollEvent(): void {
    // Refresh AOS once the first layout passes are done
    if (this.scrollRef <= 10) {
      this.scrollRef++;
    } else {
      AOS.refresh();
    }
  }
}
