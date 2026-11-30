import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { map } from 'rxjs';
import { NgxTranslateModule } from '../../translate/translate.module';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [AsyncPipe, RouterLink, NgxTranslateModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent {
  private translate = inject(TranslateService);
  words$ = this.translate.stream('Hero.Title').pipe(map((t: string) => t.split(' ')));
  sheets = ['videoflix', 'join', 'dabubble', 'coderr', 'pollo'];
}
